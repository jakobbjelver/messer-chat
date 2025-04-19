// scripts/update-benchmarks.ts
import fs from 'fs/promises';
import path from 'path';
import Papa from 'papaparse';

// Import your types
import { Model, ModelProvider, models as existingModels } from '../ai/models';
import { fileURLToPath } from 'url';
import { ChatToolTypes } from '@/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// URLs for the data
const CATEGORIES_URL = 'https://livebench.ai/categories_2025_04_02.json';
const SCORES_URL = 'https://livebench.ai/table_2025_04_02.csv';

// Path to your models file
const MODELS_FILE_PATH = path.resolve(__dirname, '../ai/models.ts');

// --- Helper Types ---
interface CategoryData {
    [category: string]: string[];
}

interface ScoreRow {
    model: string;
    [benchmark: string]: string | number; // PapaParse might return strings initially
}

// --- Mapping from LiveBench Categories to your Benchmark Keys ---
const categoryToKeyMap: { [key: string]: keyof Model['stats']['benchmarks']['livebench'] } = {
    Reasoning: 'reason',
    Coding: 'code',
    Mathematics: 'math',
    'Data Analysis': 'science', // Mapping Data Analysis to 'science' as per your structure
    Language: 'language',
    IF: 'instruction', // Mapping IF (Instruction Following) to 'instruction'
    // 'global' will be calculated separately
};

// --- Helper Function to Calculate Average ---
function calculateAverage(numbers: number[]): number | undefined {
    if (!numbers || numbers.length === 0) {
        return undefined;
    }
    const sum = numbers.reduce((acc, val) => acc + val, 0);
    const avg = sum / numbers.length;
    // Round to 2 decimal places
    return parseFloat(avg.toFixed(2));
}

// --- Main Update Function ---
async function updateBenchmarkData() {
    console.log('Starting benchmark data update...');

    try {
        // 1. Fetch Category Data
        console.log(`Fetching categories from ${CATEGORIES_URL}...`);
        const categoryResponse = await fetch(CATEGORIES_URL);
        if (!categoryResponse.ok) {
            throw new Error(`Failed to fetch categories: ${categoryResponse.statusText}`);
        }
        const categoryData = (await categoryResponse.json()) as CategoryData;
        console.log('Categories fetched successfully.');

        // Create a reverse map: benchmark name -> category name
        const benchmarkToCategory: { [benchmark: string]: string } = {};
        for (const category in categoryData) {
            categoryData[category].forEach((benchmark) => {
                benchmarkToCategory[benchmark] = category;
            });
        }

        // 2. Fetch Score Data
        console.log(`Fetching scores from ${SCORES_URL}...`);
        const scoreResponse = await fetch(SCORES_URL);
        if (!scoreResponse.ok) {
            throw new Error(`Failed to fetch scores: ${scoreResponse.statusText}`);
        }
        const scoreCsvText = await scoreResponse.text();
        console.log('Scores fetched successfully. Parsing CSV...');

        // 3. Parse Score Data
        const parseResult = Papa.parse<ScoreRow>(scoreCsvText, {
            header: true,
            skipEmptyLines: true,
            dynamicTyping: false, // Keep as strings initially for safety
        });

        if (parseResult.errors.length > 0) {
            console.error('CSV Parsing Errors:', parseResult.errors);
            throw new Error('Failed to parse CSV data.');
        }
        const scoreData = parseResult.data;
        console.log(`Parsed ${scoreData.length} model score rows.`);


        // 4. Process and Map Data
        console.log('Processing and mapping benchmark data to local models...');
        const updatedModels = existingModels.map((localModel: Model) => {
            // Find the corresponding model row in the fetched data
            // IMPORTANT: Match based on apiIdentifier. Adjust if CSV uses different names.
            const remoteModelData: ScoreRow | undefined = scoreData.find(
                (row: ScoreRow): boolean => row.model === localModel.stats.benchmarks.livebench.id
            );

            if (!remoteModelData) {
                console.warn(`WARN: No benchmark data found for model ${localModel.label}. Keeping existing benchmarks.`);
                return localModel; // Keep existing data if no match found
            }

            const categoryScores: { [key: string]: number[] } = {};
            const allScores: number[] = [];

            // Iterate over benchmarks in the remote data row
            for (const benchmarkName in remoteModelData) {
                if (benchmarkName === 'model') continue; // Skip the model identifier column

                const scoreStr = remoteModelData[benchmarkName];
                const scoreNum = parseFloat(scoreStr as string);

                if (isNaN(scoreNum)) {
                    // console.warn(`WARN: Invalid score '${scoreStr}' for ${localModel.apiIdentifier} on benchmark ${benchmarkName}. Skipping.`);
                    continue; // Skip non-numeric scores silently or add warning
                }

                const categoryName = benchmarkToCategory[benchmarkName];
                if (!categoryName) {
                    // console.warn(`WARN: Unknown benchmark '${benchmarkName}' found for ${localModel.apiIdentifier}. Skipping.`);
                    continue; // Skip benchmarks not found in category mapping
                }

                const localBenchmarkKey = categoryToKeyMap[categoryName];
                if (!localBenchmarkKey) {
                    // This shouldn't happen if categoryToKeyMap is complete, but good to check
                    console.warn(`WARN: No local key mapping found for category '${categoryName}'. Skipping benchmark ${benchmarkName}.`);
                    continue;
                }

                // Add score to the specific category list and the overall list
                if (!categoryScores[localBenchmarkKey as unknown as string]) {
                    categoryScores[localBenchmarkKey as unknown as string] = [];
                }
                categoryScores[localBenchmarkKey as unknown as string]!.push(scoreNum);
                allScores.push(scoreNum);
            }

            // Calculate averages
            const newLivebenchData: Model['stats']['benchmarks']['livebench'] = {
                id: localModel.stats.benchmarks.livebench.id,
                global: calculateAverage(allScores),
                reason: calculateAverage(categoryScores.reason || []),
                code: calculateAverage(categoryScores.code || []),
                math: calculateAverage(categoryScores.math || []),
                science: calculateAverage(categoryScores.science || []),
                language: calculateAverage(categoryScores.language || []),
                instruction: calculateAverage(categoryScores.instruction || []),
            };

            // Create a deep copy and update benchmarks
            const updatedModel = JSON.parse(JSON.stringify(localModel));

            // MERGE the new livebench data into the existing benchmarks
            updatedModel.stats.benchmarks = {
                ...localModel.stats.benchmarks, // Keep existing benchmark suites
                livebench: newLivebenchData, // Override/add livebench
            };
            console.log(` -> Updated benchmarks for ${localModel.label}`);
            return updatedModel;
        });

        // 5. Update the models.ts File
        console.log(`Updating ${MODELS_FILE_PATH}...`);

        // Read the original file content
        const originalContent = await fs.readFile(MODELS_FILE_PATH, 'utf-8');

        // -----------------------------------------------------------------------
        //  Parse the TypeScript content to extract the 'models' array
        // -----------------------------------------------------------------------
        const startMarker = 'export const models: Array<Model> = [';
        const endMarker = '] as const;';

        const startIndex = originalContent.indexOf(startMarker);
        const endIndex = originalContent.indexOf(endMarker, startIndex);

        if (startIndex === -1 || endIndex === -1) {
            throw new Error(`Could not find markers '${startMarker}' and '${endMarker}' in ${MODELS_FILE_PATH}. Cannot update file automatically.`);
        }

        //  Generate the string representation of the updated models array
        const updatedModelsString = updatedModels.map(modelToString).join(',\n');

        // Now, carefully reconstruct the file content
        const newContent =
            originalContent.substring(0, startIndex + startMarker.length) +
            '\n' +
            updatedModelsString +
            '\n' +
            originalContent.substring(endIndex);

        // Write the updated content back to the file
        await fs.writeFile(MODELS_FILE_PATH, newContent, 'utf-8');

        console.log('Benchmark data update complete!');

    } catch (error) {
        console.error('Error updating benchmark data:', error);
        process.exit(1); // Exit with error code to potentially stop build
    }
}

function modelToString(model: Model): string {
    // Helper function to properly format ModelProvider enum values
    const formatModelProvider = (provider: ModelProvider): string => {
        for (const key in ModelProvider) {
            if (ModelProvider[key as keyof typeof ModelProvider] === provider) {
                return `ModelProvider.${key}`;
            }
        }
        return `"${provider}"`; // Fallback to string literal if not found (shouldn't happen)
    };

    const formatChatTool = (chatTool: string): string => {
        for (const key in ChatToolTypes) {
            if (ChatToolTypes[key as keyof typeof ChatToolTypes] === chatTool) {
                return `ChatToolTypes.${key}`;
            }
        }
        return `'${chatTool}'`; // Fallback to string literal if not found (shouldn't happen)
    };

    return `{
      id: '${model.id}',
      label: '${model.label}',
      apiIdentifier: '${model.apiIdentifier}',
      provider: ${formatModelProvider(model.provider)},
      shortDescription: '${model.shortDescription}',
      isAvailable: ${model.isAvailable},
      stats: {
        context_window_tokens: ${model.stats.context_window_tokens},
        size: ${model.stats.size},
        pricing: {
          input: ${model.stats.pricing.input},
          output: ${model.stats.pricing.output},
          blended: ${model.stats.pricing.blended}
        },
        throughput: ${model.stats.throughput},
        latency: ${model.stats.latency},
        longDescription: '${(model.stats.longDescription || '').replace(/'/g, "\\'")}', // Escape single quotes in longDescription
        isOpenSource: ${model.stats.isOpenSource},
        isExperimental: ${model.stats.isExperimental},
        isOpenRouter: ${model.stats.isOpenRouter},
        benchmarks: {
          livebench: { // Last updated ${new Date().toDateString()}
            id: '${model.stats.benchmarks.livebench.id}',
            global: ${model.stats.benchmarks.livebench.global},
            reason: ${model.stats.benchmarks.livebench.reason},
            code: ${model.stats.benchmarks.livebench.code},
            math: ${model.stats.benchmarks.livebench.math},
            science: ${model.stats.benchmarks.livebench.science},
            language: ${model.stats.benchmarks.livebench.language},
            instruction: ${model.stats.benchmarks.livebench.instruction}
          },
          chatbotArena: {
            id: '${model.stats.benchmarks.chatbotArena?.id || ''}' // TODO: Update this if you have data
          }
        }
      },
      capabilities: {
        imageInput: ${model.capabilities.imageInput},
        toolUsage: ${model.capabilities.toolUsage},
        other: [${model.capabilities.other.map(item => `${formatChatTool(item)}`).join(', ')}]
      }
    }`;
}

// Run the update function
updateBenchmarkData();
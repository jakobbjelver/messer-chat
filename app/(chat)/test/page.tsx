'use client'
import { Markdown } from '@/components/markdown';

export default function Page() {

    const content = `# Markdown Examples

## Headings

# H1 Heading
## H2 Heading
### H3 Heading
#### H4 Heading
##### H5 Heading
###### H6 Heading

## Emphasis

*Italic text*  
_Italic text_  

**Bold text**  
__Bold text__  

**_Bold and italic text_**

## Lists

### Unordered List
- Item 1
- Item 2
  - Subitem 1
  - Subitem 2

### Ordered List
1. First item
2. Second item
   1. Subitem 1
   2. Subitem 2

## Links

[OpenAI](https://www.openai.com)

## Images

![Alt text](https://via.placeholder.com/150 "Image Title")

## Blockquotes

> This is a blockquote.
> 
> It can span multiple lines.

## Code.

### Code Block`
    return (
        <Markdown>
            {content + '<big>@@DOT@@</big>'}
        </Markdown>
    );
}

import { motion } from 'framer-motion';
import Link from 'next/link';

import { MessageIcon, MesserChatIcon } from './icons';
import { Textarea } from './ui/textarea';
import { Spotlight } from './ui/spotlight';
import { FlipWords } from './ui/flip-words';
import useSWR from 'swr';
import { getCurrentDataUser } from '@/app/(auth)/actions';
import { User } from 'next-auth';
import { useEffect, useState } from 'react';

export const Overview = () => {
  const words = [
    'ideas.',
    'planning.',
    'creating.',
    'writing.',
    'learning.',
    'exploring.',
    'understanding.',
    'analyzing.',
    'optimizing.',
    'everything.',
  ];

  const { data: dataUser, error, isLoading } = useSWR<User | null>(
    '/api/user',
    getCurrentDataUser
  );

  const [greeting, setGreeting] = useState('');
  const [contentLoaded, setContentLoaded] = useState(false);

  useEffect(() => {
    const currentHour = new Date().getHours();

    if (currentHour >= 6 && currentHour < 12) {
      setGreeting('Good morning');
    } else if (currentHour >= 12 && currentHour < 18) {
      setGreeting('Good afternoon');
    } else {
      setGreeting('Good evening');
    }
  }, []);

  useEffect(() => {
    if (!isLoading && dataUser) {
      setContentLoaded(true);
    }
  }, [dataUser, isLoading]);

  const greetingVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, delay: 0.8 } },
  };

  return (
    <motion.div
      key="overview"
      className="mx-auto w-full h-full relative"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ delay: 0.5 }}
    >
      <div className="md:h-[50rem] h-[25rem] -mt-[10rem] w-full flex md:items-center md:justify-center antialiased md:relative overflow-hidden">
        <Spotlight />
        <div className="absolute -translate-x-1/2 left-1/2 -translate-y-1/2 top-1/2 flex flex-col gap-4 items-center p-4 max-w-7xl mx-auto w-full md:pt-0">
          <MesserChatIcon size={28} className='animate-float mb-1'/>
          <div className='md:min-h-9 min-h-8'>
            {contentLoaded && (
              <motion.h1
                className="text-2xl md:text-3xl font-bold text-center bg-clip-text text-transparent bg-gradient-to-b from-foreground via-foreground to-foreground/50"
                variants={greetingVariants}
                initial="hidden"
                animate="visible"
              >
                {greeting}, {dataUser?.name}
              </motion.h1>
            )}
          </div>
          <div className="text-lg font-normal text-center w-full ml-2 text-foreground/90">
            I can assist with
            <FlipWords words={words} />
          </div>
        </div>
      </div>
    </motion.div>
  );
};
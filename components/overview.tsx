import { motion } from 'framer-motion';
import Link from 'next/link';

import { MessageIcon, MesserChatIcon } from './icons';
import { Textarea } from './ui/textarea';

export const Overview = () => {
  return (
    <motion.div
      key="overview"
      className="max-w-3xl mx-auto md:mt-20"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ delay: 0.5 }}
    >
      <div className="rounded-xl p-6 flex flex-col gap-4 leading-relaxed text-center items-center max-w-xl">
        <p className="flex flex-row justify-center gap-3 items-center mb-4">
          <MesserChatIcon size={28} />
          <span className='ml-1'>+</span>
          <MessageIcon size={32} />
        </p>
        <p>
          This is a{' '}
          <Link
            className="font-medium underline underline-offset-4"
            href="https://github.com/jakobbjelver/messer-chat"
            target="_blank"
          >
            self-deployed
          </Link>{' '}
          chatbot forked from the open source Vercel AI template. Whatever you decide to do, keep in mind to {' '}
        </p>
        <code className="rounded-md bg-muted px-2 py-1 text-lg w-fit">be your own user.</code>
        <p>
          You can learn more about the AI SDK by visiting the{' '}
          <Link
            className="font-medium underline underline-offset-4"
            href="https://sdk.vercel.ai/docs"
            target="_blank"
          >
            docs
          </Link>
          .
        </p>
      </div>
    </motion.div>
  );
};

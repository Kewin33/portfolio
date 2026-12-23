"use client";

import { useTranslations } from 'next-intl';
import { CircleHelp } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { secondary } from '../styles';

export default function VoiceHelp() {
  const t = useTranslations('SurveyTool.data');
  const commands = [
    { phrase: t('voiceCmdChoicePhrase'), description: t('voiceCmdChoiceDesc') },
    { phrase: t('voiceCmdCommentPhrase'), description: t('voiceCmdCommentDesc') },
    { phrase: t('voiceCmdSkipPhrase'), description: t('voiceCmdSkipDesc') },
    { phrase: t('voiceKeywordDone'), description: t('voiceCmdDoneDesc') },
  ];

  return (
    <Modal
      title={t('supportedVoiceCommands')}
      closeLabel={t('close')}
      trigger={
        <button type="button" className={secondary}>
          <CircleHelp size={18} aria-hidden />
          {t('voiceCommands')}
        </button>
      }
    >
      <ul className="list-inside list-disc space-y-2 text-sm">
        {commands.map((command) => (
          <li key={command.phrase}>
            <strong>{command.phrase}</strong>: {command.description}
          </li>
        ))}
      </ul>
    </Modal>
  );
}

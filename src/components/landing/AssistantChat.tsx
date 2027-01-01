"use client";

import { useState } from "react";

type Props = {
  name: string;
  title: string;
  note: string;
  sample: string;
  chat: Array<{ question: string; answer: string }>;
};

/** Pick a question, read the answer: how the CRM's assistant works, with invented figures. */
export default function AssistantChat({ name, title, note, sample, chat }: Props) {
  const [asked, setAsked] = useState(0);

  return (
    <div className="plan-ai">
      <div>
        <p className="plan-ai-name">{name}</p>
        <h3>{title}</h3>
        <p>{note}</p>
        <div className="plan-ai-questions">
          {chat.map(({ question }, index) => (
            <button key={question} type="button" aria-pressed={index === asked} onClick={() => setAsked(index)}>
              {question}
            </button>
          ))}
        </div>
      </div>
      <div className="plan-ai-chat" aria-live="polite">
        <small>{sample}</small>
        <p>{chat[asked].question}</p>
        <p>{chat[asked].answer}</p>
      </div>
    </div>
  );
}

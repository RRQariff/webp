"use client";

import { useRef } from "react";
import { Bold, Heading2, Heading3, Italic, Link2, List, ListOrdered, Quote } from "lucide-react";
import { cn } from "@/lib/utils";

export function RichTextEditor({
  name = "content",
  initialHtml = "",
  placeholder = "Tulis konten artikel di sini…",
}: {
  name?: string;
  initialHtml?: string;
  placeholder?: string;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const sync = () => {
    if (inputRef.current && editorRef.current) {
      inputRef.current.value = editorRef.current.innerHTML;
    }
  };

  const exec = (command: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    sync();
  };

  const addLink = () => {
    const url = window.prompt("Masukkan URL tautan (https://…)");
    if (!url) return;
    if (!/^https?:\/\//i.test(url) && !/^mailto:/i.test(url)) {
      window.alert("URL harus diawali http://, https://, atau mailto:");
      return;
    }
    exec("createLink", url);
  };

  const tools = [
    { label: "Tebal", icon: Bold, run: () => exec("bold") },
    { label: "Miring", icon: Italic, run: () => exec("italic") },
    { label: "Judul 2", icon: Heading2, run: () => exec("formatBlock", "<h2>") },
    { label: "Judul 3", icon: Heading3, run: () => exec("formatBlock", "<h3>") },
    { label: "Paragraf", icon: Quote, run: () => exec("formatBlock", "<p>") },
    { label: "Daftar poin", icon: List, run: () => exec("insertUnorderedList") },
    { label: "Daftar bernomor", icon: ListOrdered, run: () => exec("insertOrderedList") },
    { label: "Tautan", icon: Link2, run: addLink },
  ];

  return (
    <div className="border border-line bg-white">
      <div className="flex flex-wrap gap-1 border-b border-line bg-cream/60 p-2" role="toolbar" aria-label="Format teks">
        {tools.map((t) => (
          <button
            key={t.label}
            type="button"
            onClick={t.run}
            title={t.label}
            aria-label={t.label}
            className="inline-flex h-9 w-9 items-center justify-center text-ink/75 transition-colors hover:bg-white hover:text-ink"
          >
            <t.icon className="h-4 w-4" aria-hidden />
          </button>
        ))}
      </div>
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Konten artikel"
        data-placeholder={placeholder}
        onInput={sync}
        onBlur={sync}
        className={cn(
          "rich-textEditor rich-text min-h-72 max-h-[32rem] overflow-y-auto px-4 py-3 text-sm focus:outline-none",
        )}
        dangerouslySetInnerHTML={{ __html: initialHtml }}
      />
      <input ref={inputRef} type="hidden" name={name} defaultValue={initialHtml} />
    </div>
  );
}

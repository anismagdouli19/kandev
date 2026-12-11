"use client";

import { IconSearch, IconX } from "@tabler/icons-react";
import { Input } from "@kandev/ui/input";
import { useTranslation } from "react-i18next";
import { PanelHeaderBar } from "./panel-primitives";

type ChangesPanelFileFilterProps = {
  value: string;
  onChange: (value: string) => void;
};

export function ChangesPanelFileFilter({ value, onChange }: ChangesPanelFileFilterProps) {
  const { t } = useTranslation();
  return (
    <PanelHeaderBar>
      <IconSearch className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
      <Input
        type="text"
        controlSize="none"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") onChange("");
        }}
        aria-label={t("review:filterChangedFiles")}
        placeholder={t("task:searchFiles2")}
        data-testid="changes-file-filter"
        className="flex-1 min-w-0 h-5 text-xs border-none bg-transparent shadow-none focus-visible:ring-0 px-2"
      />
      {value ? (
        <button
          type="button"
          aria-label={t("common:close")}
          onClick={() => onChange("")}
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
        >
          <IconX className="h-3.5 w-3.5" />
        </button>
      ) : null}
    </PanelHeaderBar>
  );
}

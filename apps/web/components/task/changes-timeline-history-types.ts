import type { VisibleRow } from "@/hooks/use-tree";
import type { ChangesTreeNode } from "./changes-file-tree-model";
import type { CommitDetailTarget } from "@/lib/state/diff-target-types";
import type { CommitItem } from "./commit-row";
import type { CommitInlineDetailSnapshot, CommitInlineFile } from "./changes-inline-commit-state";
import type { FileInfo } from "@/lib/state/store";

export const HISTORY_REPOSITORY_ROW_KIND = "history-repository" as const;

export type ChangesTimelineGroupDescriptor = {
  key: string;
  testId?: string;
  attributes?: Record<string, string>;
};

type ChangesHistoryRowBase = {
  key: string;
  sectionKey: string;
  groups: ChangesTimelineGroupDescriptor[];
  paddingInlineStartPx?: number;
  paddingBlockEndPx?: number;
};

export type ChangesHistoryTimelineRow =
  | (ChangesHistoryRowBase & {
      kind: "history-section";
      historyKind: "pr" | "commits";
      label: string;
      testId: string;
      count: number;
      collapsed: boolean;
      showActions: boolean;
    })
  | (ChangesHistoryRowBase & {
      kind: typeof HISTORY_REPOSITORY_ROW_KIND;
      historyKind: "pr" | "commits";
      repositoryName: string;
      count: number;
      collapsed: boolean;
      showActions: boolean;
    })
  | (ChangesHistoryRowBase & {
      kind: "pr-file";
      path: string;
      prKey?: string;
      status: FileInfo["status"];
      plus?: number;
      minus?: number;
      oldPath?: string;
      repositoryName: string;
    })
  | (ChangesHistoryRowBase & {
      kind: "commit";
      commit: CommitItem;
      target: CommitDetailTarget;
      targetKey: string;
      expanded: boolean;
      isLatest: boolean;
      detail: CommitInlineDetailSnapshot;
    })
  | (ChangesHistoryRowBase & {
      kind: "commit-directory";
      target: CommitDetailTarget;
      row: VisibleRow<ChangesTreeNode>;
    })
  | (ChangesHistoryRowBase & {
      kind: "commit-file";
      target: CommitDetailTarget;
      file: CommitInlineFile;
      treeMode: boolean;
      indentPx: number;
    })
  | (ChangesHistoryRowBase & {
      kind: "commit-status";
      target: CommitDetailTarget;
      status: "error" | "empty";
      error?: string;
    });

export type ChangesHistoryPRFileInput = {
  path: string;
  prKey?: string;
  status: FileInfo["status"];
  plus?: number;
  minus?: number;
  oldPath?: string;
  repository_name?: string;
};

export type ChangesHistoryCommitInput = {
  commit: CommitItem;
  detail: CommitInlineDetailSnapshot;
};

export type ChangesLayout = "flat" | "tree";

export type ChangesHistorySectionInput =
  | {
      kind: "pr";
      sectionKey: string;
      label: string;
      testId: string;
      collapsed: boolean;
      files: ChangesHistoryPRFileInput[];
      collapsedRepositories: ReadonlySet<string>;
      /** Case-insensitive path query used to filter this section's files. */
      fileFilter?: string;
    }
  | {
      kind: "commits";
      sectionKey: string;
      label: string;
      testId: string;
      collapsed: boolean;
      commits: ChangesHistoryCommitInput[];
      collapsedRepositories: ReadonlySet<string>;
      collapsedDirectories: ReadonlySet<string>;
      layout: ChangesLayout;
      showActions?: boolean;
      /** Case-insensitive path query used to filter this section's files. */
      fileFilter?: string;
    };

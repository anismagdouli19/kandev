import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TooltipProvider } from "@kandev/ui/tooltip";
import { StateProvider } from "@/components/state-provider";
import type { ChangesPanelBodyProps } from "./changes-panel-data";
import {
  useChangesInlineCommitDetails,
  useChangesPanelContextIdentity,
} from "./use-changes-inline-commit-details";

const mocks = vi.hoisted(() => ({
  fileFilters: [] as Array<string | undefined>,
}));

vi.mock("@/components/toast-provider", () => ({
  useToast: () => ({ toast: vi.fn() }),
}));

vi.mock("./changes-panel-dialogs", () => ({
  DiscardDialog: () => null,
  AmendDialog: () => null,
  ResetDialog: () => null,
}));

vi.mock("./changes-panel-timeline", () => ({
  ReviewProgressBar: () => null,
}));

vi.mock("./changes-panel-timeline-content", () => ({
  ChangesPanelTimelineContent: (props: { fileFilter?: string }) => {
    mocks.fileFilters.push(props.fileFilter);
    return <div data-testid="timeline-content" />;
  },
}));

import { ChangesPanelBody } from "./changes-panel-body";

type BodyTestProps = Omit<
  ChangesPanelBodyProps,
  "inlineCommitDetails" | "inlineCommitDetailVersion" | "contextKey"
>;

function panelProps(): BodyTestProps {
  const noop = () => {};
  return {
    hasAnything: true,
    hasUnstaged: true,
    hasStaged: false,
    hasCommits: true,
    commitsInitialLoading: false,
    hasPRFiles: false,
    hasPRCommits: false,
    relation: { presentation: "combined" } as unknown as ChangesPanelBodyProps["relation"],
    resolution: {} as ChangesPanelBodyProps["resolution"],
    resolutionTarget: null,
    providerPRNumber: undefined,
    pushDisabled: false,
    pullDisabled: false,
    canPush: false,
    canCreatePR: false,
    existingPrUrl: undefined,
    unstagedFiles: [
      {
        path: "src/app.ts",
        status: "modified" as const,
        staged: false,
        plus: 1,
        minus: 0,
        oldPath: undefined,
      },
    ],
    stagedFiles: [],
    prFiles: [],
    prCommits: [],
    commits: [],
    pendingStageFiles: new Set(),
    reviewedCount: 0,
    totalFileCount: 0,
    aheadCount: 0,
    comparisonTargets: [],
    comparisonUnavailable: false,
    comparisonErrorCode: null,
    gitStatus: {
      hasPriorData: false,
      membershipReady: false,
      refreshPending: false,
      loading: false,
      unavailable: false,
      detailsPending: false,
      failedRepositories: [],
      showEmpty: false,
    },
    isLoading: false,
    loadingOperation: null,
    dialogs: {} as ChangesPanelBodyProps["dialogs"],
    onOpenDiffFile: noop,
    onEditFile: noop,
    onOpenCommitDetail: noop,
    onRevertCommit: noop,
    onStageAll: noop,
    onUnstageAll: noop,
    onStage: async () => {},
    onUnstage: async () => {},
    onBulkStage: noop,
    onBulkUnstage: noop,
    onBulkDiscard: noop,
    onPush: noop,
    onForcePush: noop,
    stagedFileCount: 0,
    stagedAdditions: 0,
    stagedDeletions: 0,
    repoDisplayName: (repositoryName: string) => repositoryName,
  };
}

function OwnedPanel(props: BodyTestProps) {
  const context = useChangesPanelContextIdentity();
  const details = useChangesInlineCommitDetails(context);
  return (
    <ChangesPanelBody
      {...props}
      inlineCommitDetails={details.state}
      inlineCommitDetailVersion={details.version}
      contextKey={context.contextKey}
    />
  );
}

function TestPanel(props: BodyTestProps) {
  return (
    <TooltipProvider>
      <StateProvider>
        <OwnedPanel {...props} />
      </StateProvider>
    </TooltipProvider>
  );
}

afterEach(() => {
  cleanup();
  mocks.fileFilters.length = 0;
});

describe("ChangesPanelBody file filter", () => {
  it("shows the filter input whenever there are changes and forwards the query", () => {
    render(<TestPanel {...panelProps()} />);
    expect(mocks.fileFilters.at(-1)).toBe("");

    const input = screen.getByTestId("changes-file-filter");
    fireEvent.change(input, { target: { value: "SRC/app" } });
    expect(mocks.fileFilters.at(-1)).toBe("SRC/app");

    const clear = screen.getByRole("button", { name: "Close" });
    fireEvent.click(clear);
    expect((input as HTMLInputElement).value).toBe("");
    expect(mocks.fileFilters.at(-1)).toBe("");
  });

  it("clears the query on Escape", () => {
    render(<TestPanel {...panelProps()} />);
    const input = screen.getByTestId("changes-file-filter");
    fireEvent.change(input, { target: { value: "src" } });
    expect(mocks.fileFilters.at(-1)).toBe("src");

    fireEvent.keyDown(input, { key: "Escape" });
    expect((input as HTMLInputElement).value).toBe("");
    expect(mocks.fileFilters.at(-1)).toBe("");
  });

  it("hides the filter input when the panel has nothing to show", () => {
    render(
      <TestPanel
        {...panelProps()}
        hasAnything={false}
        hasUnstaged={false}
        hasCommits={false}
        unstagedFiles={[]}
        commits={[]}
        gitStatus={{ ...panelProps().gitStatus, membershipReady: true, showEmpty: true }}
      />,
    );
    expect(screen.queryByTestId("changes-file-filter")).toBeNull();
    expect(screen.queryByTestId("timeline-content")).toBeNull();
  });
});

import { BlockSpinner } from "@/components/ui/BlockSpinner";

export default function GameLoading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <BlockSpinner label="Generating terrain" />
    </div>
  );
}

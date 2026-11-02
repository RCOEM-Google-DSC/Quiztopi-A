// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HeartBar } from "@/components/ui/HeartBar";

describe("HeartBar", () => {
  it("shows how many hearts are left out of the maximum", () => {
    render(<HeartBar lives={2} maxLives={3} />);
    expect(screen.getByRole("img", { name: "2 of 3 hearts left" })).toBeInTheDocument();
  });

  it("draws one heart per maximum life", () => {
    const { container } = render(<HeartBar lives={1} maxLives={3} />);
    expect(container.querySelectorAll("svg")).toHaveLength(3);
  });

  it("renders nothing when lives are unlimited", () => {
    const { container } = render(<HeartBar lives={null} maxLives={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("updates when a heart is lost", () => {
    const { rerender } = render(<HeartBar lives={3} maxLives={3} />);
    rerender(<HeartBar lives={2} maxLives={3} />);
    expect(screen.getByRole("img", { name: "2 of 3 hearts left" })).toBeInTheDocument();
  });
});

import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import RecordPage from "@/app/record/page";

test("submits a meal record quickly", () => {
  render(<RecordPage />);

  fireEvent.change(screen.getByLabelText(/餐次/i), {
    target: { value: "dinner" }
  });
  fireEvent.change(screen.getByLabelText(/内容/i), {
    target: { value: "鸡胸肉和蔬菜" }
  });
  fireEvent.click(screen.getByRole("button", { name: /保存记录/i }));

  expect(screen.getByText(/记录已保存/i)).toBeInTheDocument();
});

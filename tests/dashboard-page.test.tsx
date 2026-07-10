import React from "react";
import { render, screen } from "@testing-library/react";
import HomePage from "@/app/page";
import FamilyPage from "@/app/family/page";
import PlanPage from "@/app/plan/page";
import TrendsPage from "@/app/trends/page";

test("renders dashboard shell navigation", () => {
  render(<HomePage />);
  expect(
    screen.getByRole("heading", { name: /家庭减肥指挥台/i })
  ).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /记录/i })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /趋势/i })).toBeInTheDocument();
});

test("renders today's overview and family members", () => {
  render(<HomePage />);
  expect(screen.getByText(/今日总览/i)).toBeInTheDocument();
  expect(screen.getByText(/主任务卡/i)).toBeInTheDocument();
  expect(screen.getAllByText(/晨起称重/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/王超/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/杨超/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/王芊洋/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/王梓阳/i).length).toBeGreaterThan(0);
});

test("renders trend, family, and goal pages", () => {
  render(<TrendsPage />);
  expect(screen.getByText(/体重趋势/i)).toBeInTheDocument();

  render(<FamilyPage />);
  expect(screen.getByText(/家庭互动/i)).toBeInTheDocument();

  render(<PlanPage />);
  expect(screen.getByText(/阶段目标/i)).toBeInTheDocument();
});

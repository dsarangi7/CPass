import { test, expect, jest } from "@jest/globals";
import { render, screen, fireEvent } from "@testing-library/react-native";
import {
  SafeAreaProvider,
  initialWindowMetrics,
} from "react-native-safe-area-context";
import Home from "../app/(tabs)/index";
import { blank, empty } from "../src/model";
import { router } from "expo-router";
import { useVault } from "../src/vault";
jest.mock("lucide-react-native", () => ({ Settings: () => null }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
test("repeat action opens reconfirmation for the latest journey", async () => {
  useVault.setState({
    data: {
      ...empty,
      profiles: [{ ...blank, id: "p", name: "Traveller" }],
      active: "p",
      trips: [
        {
          id: "t",
          route: "Macau → Zhuhai",
          people: ["p"],
          port: "Gongbei",
          date: "2026-12-03",
          address: "",
          service: "",
          transport: "",
          purpose: "",
        },
      ],
    },
  });
  await render(
    <SafeAreaProvider
      initialMetrics={
        initialWindowMetrics || {
          frame: { x: 0, y: 0, width: 390, height: 844 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }
      }
    >
      <Home />
    </SafeAreaProvider>,
  );
  await fireEvent.press(
    screen.getByRole("button", { name: "Repeat last trip" }),
  );
  expect(router.push).toHaveBeenCalledWith({
    pathname: "/prepare",
    params: { route: "Macau → Zhuhai", repeat: "t" },
  });
});

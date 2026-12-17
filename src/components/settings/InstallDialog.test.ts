import { describe, it, expect } from "vitest";
  import { render, screen, fireEvent } from "@testing-library/svelte";
  import InstallDialog from "./InstallDialog.svelte";
  import "../../i18n";

  describe("InstallDialog", () => {
    it("renders App tab content when open", () => {
      render(InstallDialog, { props: { open: true, onClose: () => {} } });
      expect(screen.getByText("App")).toBeInTheDocument();
      expect(screen.getByAltText(/Google Play/i)).toBeInTheDocument();
      expect(screen.getByAltText(/App Store/i)).toBeInTheDocument();
    });

    it("switches to PWA instructions", async () => {
      render(InstallDialog, { props: { open: true, onClose: () => {} } });
      await fireEvent.click(screen.getByText("PWA"));
      expect(screen.getByText(/iOS/i)).toBeInTheDocument();
      expect(screen.getByText(/Android/i)).toBeInTheDocument();
    });

    it("does not render when closed", () => {
      render(InstallDialog, { props: { open: false, onClose: () => {} } });
      expect(screen.queryByText("App")).not.toBeInTheDocument();
    });
  });

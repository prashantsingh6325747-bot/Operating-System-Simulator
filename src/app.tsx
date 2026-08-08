import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/AppLayout";
import HomePage from "./pages/HomePage";
import OSTypesPage from "./pages/OSTypesPage";
import SystemStructurePage from "./pages/SystemStructurePage";
import OSServicesPage from "./pages/OSServicesPage";
import SystemCallsPage from "./pages/SystemCallsPage";
import KernelPage from "./pages/KernelPage";
import BootingPage from "./pages/BootingPage";
import InterruptsPage from "./pages/InterruptsPage";
import ProcessManagementPage from "./pages/ProcessManagementPage";
import PCBPage from "./pages/PCBPage";
import ProcessSchedulingPage from "./pages/ProcessSchedulingPage";
import CPUSchedulingPage from "./pages/CPUSchedulingPage";
import ThreadsPage from "./pages/ThreadsPage";
import SynchronizationPage from "./pages/SynchronizationPage";
import IPCPage from "./pages/IPCPage";
import DeadlocksPage from "./pages/DeadlocksPage";
import MemoryManagementPage from "./pages/MemoryManagementPage";
import PageReplacementPage from "./pages/PageReplacementPage";
import DiskSchedulingPage from "./pages/DiskSchedulingPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/os-types" element={<OSTypesPage />} />
            <Route path="/system-structure" element={<SystemStructurePage />} />
            <Route path="/os-services" element={<OSServicesPage />} />
            <Route path="/system-calls" element={<SystemCallsPage />} />
            <Route path="/kernel" element={<KernelPage />} />
            <Route path="/booting" element={<BootingPage />} />
            <Route path="/interrupts" element={<InterruptsPage />} />
            <Route path="/process-management" element={<ProcessManagementPage />} />
            <Route path="/pcb" element={<PCBPage />} />
            <Route path="/process-scheduling" element={<ProcessSchedulingPage />} />
            <Route path="/cpu-scheduling" element={<CPUSchedulingPage />} />
            <Route path="/threads" element={<ThreadsPage />} />
            <Route path="/synchronization" element={<SynchronizationPage />} />
            <Route path="/ipc" element={<IPCPage />} />
            <Route path="/deadlocks" element={<DeadlocksPage />} />
            <Route path="/memory-management" element={<MemoryManagementPage />} />
            <Route path="/page-replacement" element={<PageReplacementPage />} />
            <Route path="/disk-scheduling" element={<DiskSchedulingPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

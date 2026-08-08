import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/applayout";
import HomePage from "./pages/homepage";
import OSTypesPage from "./pages/ostypespage";
import SystemStructurePage from "./pages/systemstructurepage";
import OSServicesPage from "./pages/osservicespage";
import SystemCallsPage from "./pages/systemcallspage";
import KernelPage from "./pages/kernelpage";
import BootingPage from "./pages/bootingpage";
import InterruptsPage from "./pages/interruptspage";
import ProcessManagementPage from "./pages/processmanagementpage";
import PCBPage from "./pages/pcbpage";
import ProcessSchedulingPage from "./pages/processschedulingpage";
import CPUSchedulingPage from "./pages/cpuschedulingpage";
import ThreadsPage from "./pages/threadspage";
import SynchronizationPage from "./pages/synchronizationpage";
import IPCPage from "./pages/ipcpage";
import DeadlocksPage from "./pages/deadlockspage";
import MemoryManagementPage from "./pages/memorymanagementpage";
import PageReplacementPage from "./pages/pagereplacementpage";
import DiskSchedulingPage from "./pages/diskschedulingpage";
import NotFound from "./pages/notfound";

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

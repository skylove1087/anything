import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      cacheTime: 1000 * 60 * 30,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const globalStyles = `
  :root {
    --bg-primary: #0B0B0F;
    --bg-secondary: #13131A;
    --bg-tertiary: #1A1A24;
    --bg-card: #16161F;
    --accent-violet: #8B5CF6;
    --accent-violet-glow: rgba(139,92,246,0.4);
    --accent-violet-dim: rgba(139,92,246,0.12);
    --accent-emerald: #10B981;
    --accent-emerald-glow: rgba(16,185,129,0.35);
    --accent-cyan: #06B6D4;
    --accent-amber: #F59E0B;
    --accent-pink: #EC4899;
    --text-primary: #F1F1F3;
    --text-secondary: #8B8B9E;
    --text-muted: #4B4B5E;
    --glass-bg: rgba(22,22,31,0.75);
    --glass-border: rgba(139,92,246,0.18);
    --border-subtle: rgba(255,255,255,0.06);
  }
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { background: #0B0B0F; }
  body { background: #0B0B0F; color: #F1F1F3; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; overflow-x: hidden; }
  ::-webkit-scrollbar { width: 4px; height: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(139,92,246,0.3); border-radius: 4px; }
  ::-webkit-scrollbar-thumb:hover { background: rgba(139,92,246,0.6); }
  input[type=range] { -webkit-appearance: none; background: transparent; cursor: pointer; width: 100%; }
  input[type=range]::-webkit-slider-runnable-track { height: 4px; border-radius: 2px; background: rgba(255,255,255,0.1); }
  input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 14px; height: 14px; border-radius: 50%; background: #8B5CF6; margin-top: -5px; box-shadow: 0 0 8px rgba(139,92,246,0.5); }
  @keyframes pulse-glow { 0%,100% { box-shadow: 0 0 10px rgba(139,92,246,0.4); } 50% { box-shadow: 0 0 30px rgba(139,92,246,0.7), 0 0 60px rgba(139,92,246,0.2); } }
  @keyframes slide-in-up { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
  @keyframes slide-in-left { from { transform: translateX(-20px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
  @keyframes slide-in-right { from { transform: translateX(20px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
  @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
  @keyframes shimmer { 0% { background-position: -1000px 0; } 100% { background-position: 1000px 0; } }
  @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  @keyframes glow-pulse { 0%,100% { opacity: 0.6; } 50% { opacity: 1; } }
  @keyframes scan { 0% { top: 0; } 100% { top: 100%; } }
  @keyframes float { 0%,100% { transform: translateY(0px); } 50% { transform: translateY(-6px); } }
  @keyframes progress-fill { from { width: 0%; } to { width: 100%; } }
  @keyframes orbit { from { transform: rotate(0deg) translateX(12px) rotate(0deg); } to { transform: rotate(360deg) translateX(12px) rotate(-360deg); } }
  @keyframes sweep { 0% { transform: translateX(-200%); } 100% { transform: translateX(400%); } }
  @keyframes counting { from { opacity: 0.6; } to { opacity: 1; } }
  .animate-slide-up { animation: slide-in-up 0.35s cubic-bezier(0.16,1,0.3,1) forwards; }
  .animate-slide-left { animation: slide-in-left 0.3s cubic-bezier(0.16,1,0.3,1) forwards; }
  .animate-slide-right { animation: slide-in-right 0.3s cubic-bezier(0.16,1,0.3,1) forwards; }
  .animate-fade-in { animation: fade-in 0.4s ease forwards; }
  .animate-pulse-glow { animation: pulse-glow 2s ease-in-out infinite; }
  .animate-float { animation: float 3s ease-in-out infinite; }
  .animate-spin-slow { animation: spin-slow 8s linear infinite; }
  .glass { background: rgba(22,22,31,0.75); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); border: 1px solid rgba(139,92,246,0.15); }
  .glass-dark { background: rgba(11,11,15,0.85); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border: 1px solid rgba(255,255,255,0.05); }
  .shimmer { background: linear-gradient(90deg, #1A1A24 25%, #16161F 50%, #1A1A24 75%); background-size: 1000px 100%; animation: shimmer 1.5s infinite linear; }
  .glow-violet { box-shadow: 0 0 20px rgba(139,92,246,0.4), 0 0 40px rgba(139,92,246,0.15); }
  .glow-emerald { box-shadow: 0 0 20px rgba(16,185,129,0.4), 0 0 40px rgba(16,185,129,0.1); }
  .text-glow { text-shadow: 0 0 20px rgba(139,92,246,0.6); }
  .gradient-border { position: relative; }
  .gradient-border::before { content: ''; position: absolute; inset: 0; border-radius: inherit; padding: 1px; background: linear-gradient(135deg, rgba(139,92,246,0.5), rgba(16,185,129,0.2), rgba(139,92,246,0.1)); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; }
`;

export default function RootLayout({ children }) {
  return (
    <QueryClientProvider client={queryClient}>
      <style dangerouslySetInnerHTML={{ __html: globalStyles }} />
      {children}
    </QueryClientProvider>
  );
}

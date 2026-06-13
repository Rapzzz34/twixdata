import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { useAuth } from "@/contexts/AuthContext";
import { Link, useLocation } from "wouter";
import { FileUploader } from "@/components/FileUploader";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Settings2, Music, Save, ToggleLeft, ToggleRight } from "lucide-react";

export default function AdminSettings() {
  const { user, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [bgmUrl, setBgmUrl] = useState("");
  const [bgmEnabled, setBgmEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (user && user.role !== "admin") setLocation("/");
    if (user === null) setLocation("/admin/login");
  }, [user, authLoading]);

  const token = () => localStorage.getItem("twixtor_token");

  useEffect(() => {
    const load = async () => {
      try {
        const [bgmRes, enabledRes] = await Promise.all([
          fetch("/api/settings/bgm_url"),
          fetch("/api/settings/bgm_enabled"),
        ]);
        const bgmData = await bgmRes.json();
        const enabledData = await enabledRes.json();
        if (bgmData?.value) setBgmUrl(bgmData.value);
        if (enabledData?.value) setBgmEnabled(enabledData.value === "true");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const saveSetting = async (key: string, value: string) => {
    await fetch(`/api/admin/settings/${key}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
      body: JSON.stringify({ value }),
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await Promise.all([
        saveSetting("bgm_url", bgmUrl),
        saveSetting("bgm_enabled", String(bgmEnabled)),
      ]);
      toast({ title: "Pengaturan disimpan!" });
      window.dispatchEvent(new Event("settings-updated"));
    } catch {
      toast({ title: "Gagal menyimpan", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 md:pb-0">
      <Navbar />
      <main className="container mx-auto px-4 md:px-6 py-8 max-w-2xl">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/admin" className="text-white/40 hover:text-white transition-colors"><ArrowLeft className="h-5 w-5" /></Link>
          <Settings2 className="h-6 w-6 text-white/60" />
          <h1 className="text-2xl font-bold text-white">Pengaturan Web</h1>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1,2,3].map(i => <div key={i} className="h-20 rounded-xl bg-white/5 animate-pulse" />)}
          </div>
        ) : (
          <div className="space-y-5">
            {/* BGM Section */}
            <div className="glass-panel rounded-2xl p-6 border border-white/8">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-white/8 flex items-center justify-center">
                  <Music className="h-5 w-5 text-white/60" />
                </div>
                <div>
                  <h2 className="font-semibold text-white">Backsound Web</h2>
                  <p className="text-xs text-white/40">Musik latar yang muncul di semua halaman</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b border-white/8">
                  <div>
                    <p className="text-sm text-white/80">Aktifkan Backsound</p>
                    <p className="text-xs text-white/35">Musik akan otomatis play saat web dibuka</p>
                  </div>
                  <button onClick={() => setBgmEnabled(!bgmEnabled)} className="flex-shrink-0">
                    {bgmEnabled ? (
                      <ToggleRight className="h-8 w-8 text-white" />
                    ) : (
                      <ToggleLeft className="h-8 w-8 text-white/30" />
                    )}
                  </button>
                </div>

                <div className="space-y-2">
                  <label className="text-xs text-white/50">Upload File Audio (MP3/WAV/dll)</label>
                  <FileUploader
                    accept="audio/*"
                    label="Upload Audio"
                    currentUrl={bgmUrl}
                    previewType="audio"
                    onUpload={(url) => setBgmUrl(url)}
                  />
                  <p className="text-xs text-white/30">— atau konversi dari video —</p>
                  <FileUploader
                    accept="video/*,audio/*"
                    label="Upload Video → MP3"
                    currentUrl=""
                    previewType="audio"
                    toMp3
                    onUpload={(url) => setBgmUrl(url)}
                  />
                  {bgmUrl && (
                    <p className="text-[10px] text-white/25 break-all">{bgmUrl}</p>
                  )}
                </div>

                {bgmUrl && (
                  <div className="glass-panel rounded-xl p-3 border border-white/8">
                    <p className="text-xs text-white/40 mb-2">Preview audio:</p>
                    <audio src={bgmUrl} controls className="w-full" />
                  </div>
                )}
              </div>
            </div>

            <Button type="button" onClick={handleSave} disabled={saving} className="w-full bg-white hover:bg-white/90 text-black font-semibold h-11">
              <Save className="h-4 w-4 mr-2" />
              {saving ? "Menyimpan..." : "Simpan Pengaturan"}
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}

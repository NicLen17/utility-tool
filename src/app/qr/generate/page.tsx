"use client";

import { useEffect, useState } from "react";
import { Download, QrCode } from "lucide-react";
import { toast } from "sonner";
import { ToolPage } from "@/components/shared/tool-page";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type QrType = "text" | "url" | "wifi" | "vcard";

type GenerateBody =
  | { type: "text"; content: string; size: number; format: "png" | "svg" }
  | { type: "url"; content: string; size: number; format: "png" | "svg" }
  | {
      type: "wifi";
      ssid: string;
      password: string;
      encryption: "WPA" | "WEP" | "nopass";
      size: number;
      format: "png" | "svg";
    }
  | {
      type: "vcard";
      name: string;
      phone?: string;
      email?: string;
      size: number;
      format: "png" | "svg";
    };

export default function QrGeneratePage() {
  const [qrType, setQrType] = useState<QrType>("text");
  const [size, setSize] = useState(300);
  const [format, setFormat] = useState<"png" | "svg">("png");

  const [text, setText] = useState("Hello from Utility Tool!");
  const [url, setUrl] = useState("https://example.com");
  const [ssid, setSsid] = useState("MyNetwork");
  const [wifiPassword, setWifiPassword] = useState("");
  const [encryption, setEncryption] = useState<"WPA" | "WEP" | "nopass">("WPA");
  const [name, setName] = useState("Jane Doe");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function buildBody(): GenerateBody | null {
    switch (qrType) {
      case "text":
        if (!text.trim()) return null;
        return { type: "text", content: text, size, format };
      case "url":
        if (!url.trim()) return null;
        return { type: "url", content: url, size, format };
      case "wifi":
        if (!ssid.trim()) return null;
        return { type: "wifi", ssid, password: wifiPassword, encryption, size, format };
      case "vcard":
        if (!name.trim()) return null;
        return { type: "vcard", name, phone: phone || undefined, email: email || undefined, size, format };
    }
  }

  async function generate() {
    const body = buildBody();
    if (!body) {
      setError("Please fill in the required fields.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/qr/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? "Failed to generate QR code");
      }

      const nextBlob = await res.blob();
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setBlob(nextBlob);
      setPreviewUrl(URL.createObjectURL(nextBlob));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed");
      setBlob(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    } finally {
      setLoading(false);
    }
  }

  function download() {
    if (!blob || !previewUrl) return;
    const ext = format === "svg" ? "svg" : "png";
    const a = document.createElement("a");
    a.href = previewUrl;
    a.download = `qrcode.${ext}`;
    a.click();
    toast.success("Download started");
  }

  return (
    <ToolPage
      toolId="qr-generate"
      title="QR Code Generator"
      description="Create QR codes for text, URLs, WiFi networks and vCards."
      href="/qr/generate"
    >
      <div className="flex flex-col gap-6">
        <Tabs value={qrType} onValueChange={(v) => v && setQrType(v as QrType)}>
          <TabsList>
            <TabsTrigger value="text">Text</TabsTrigger>
            <TabsTrigger value="url">URL</TabsTrigger>
            <TabsTrigger value="wifi">WiFi</TabsTrigger>
            <TabsTrigger value="vcard">vCard</TabsTrigger>
          </TabsList>

          <TabsContent value="text" className="flex flex-col gap-2">
            <Label htmlFor="qr-text">Text content</Label>
            <Input id="qr-text" value={text} onChange={(e) => setText(e.target.value)} />
          </TabsContent>

          <TabsContent value="url" className="flex flex-col gap-2">
            <Label htmlFor="qr-url">URL</Label>
            <Input id="qr-url" type="url" value={url} onChange={(e) => setUrl(e.target.value)} />
          </TabsContent>

          <TabsContent value="wifi" className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="ssid">Network name (SSID)</Label>
              <Input id="ssid" value={ssid} onChange={(e) => setSsid(e.target.value)} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="wifi-pass">Password</Label>
              <Input
                id="wifi-pass"
                type="password"
                value={wifiPassword}
                onChange={(e) => setWifiPassword(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Encryption</Label>
              <Select value={encryption} onValueChange={(v) => v && setEncryption(v as typeof encryption)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="WPA">WPA/WPA2</SelectItem>
                    <SelectItem value="WEP">WEP</SelectItem>
                    <SelectItem value="nopass">No password</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </TabsContent>

          <TabsContent value="vcard" className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="vcard-name">Full name</Label>
              <Input id="vcard-name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="vcard-phone">Phone (optional)</Label>
              <Input id="vcard-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="vcard-email">Email (optional)</Label>
              <Input id="vcard-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </TabsContent>
        </Tabs>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label>Size: {size}px</Label>
            <Slider
              value={[size]}
              onValueChange={(v) => setSize(Array.isArray(v) ? (v[0] ?? 300) : 300)}
              min={128}
              max={512}
              step={8}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Format</Label>
            <Select value={format} onValueChange={(v) => v && setFormat(v as "png" | "svg")}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="png">PNG</SelectItem>
                  <SelectItem value="svg">SVG</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button disabled={loading} onClick={() => void generate()}>
            <QrCode data-icon="inline-start" />
            {loading ? "Generating…" : "Generate"}
          </Button>
          <Button variant="outline" disabled={!blob} onClick={download}>
            <Download data-icon="inline-start" />
            Download
          </Button>
        </div>

        {error ? (
          <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        {previewUrl && format === "png" ? (
          <div className="flex justify-center rounded-xl border bg-white p-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previewUrl} alt="Generated QR code" width={size} height={size} className="max-w-full" />
          </div>
        ) : null}

        {previewUrl && format === "svg" ? (
          <div className="flex justify-center rounded-xl border bg-white p-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previewUrl} alt="Generated QR code" className="max-w-full" style={{ width: size }} />
          </div>
        ) : null}
      </div>
    </ToolPage>
  );
}

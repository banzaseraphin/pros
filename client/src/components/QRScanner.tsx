import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertCircle, Loader2, MapPin } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface QRScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (qrCode: string, latitude?: number, longitude?: number, accuracy?: number) => void;
  enableGPS?: boolean;
}

export function QRScanner({ isOpen, onClose, onScanSuccess, enableGPS = true }: QRScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<"idle" | "requesting" | "granted" | "denied">("idle");
  const [gpsCoords, setGpsCoords] = useState<{
    latitude: number;
    longitude: number;
    accuracy: number;
  } | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationIdRef = useRef<number | null>(null);

  // Request GPS coordinates
  useEffect(() => {
    if (!isOpen || !enableGPS) return;

    setGpsStatus("requesting");
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setGpsCoords({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
          });
          setGpsStatus("granted");
        },
        (err) => {
          console.warn("GPS error:", err);
          setGpsStatus("denied");
          setError("GPS access denied. Scan will proceed without location verification.");
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      setGpsStatus("denied");
      setError("Geolocation not supported by this browser.");
    }
  }, [isOpen, enableGPS]);

  // Start camera stream
  useEffect(() => {
    if (!isOpen) return;

    const startCamera = async () => {
      try {
        setError(null);
        setIsScanning(true);

        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        });

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to access camera. Please check permissions."
        );
        setIsScanning(false);
      }
    };

    startCamera();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, [isOpen]);

  // QR code scanning loop
  useEffect(() => {
    if (!isScanning || !videoRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const scanFrame = () => {
      if (!videoRef.current || !isScanning) return;

      try {
        // Draw video frame to canvas
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        ctx.drawImage(videoRef.current, 0, 0);

        // Get image data
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        // Simple QR detection: look for patterns
        // In production, use a proper QR library like jsqr
        // For now, we'll use a placeholder that detects dark regions
        let darkPixels = 0;
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const brightness = (r + g + b) / 3;
          if (brightness < 128) darkPixels++;
        }

        // If significant dark region detected, prompt for manual QR entry
        // In production, use jsqr library for actual QR detection
        const darkRatio = darkPixels / (canvas.width * canvas.height);
        if (darkRatio > 0.2) {
          // Detected potential QR code pattern
          // Note: For production, integrate jsqr library for actual decoding
        }
      } catch (err) {
        console.error("Scan error:", err);
      }

      animationIdRef.current = requestAnimationFrame(scanFrame);
    };

    animationIdRef.current = requestAnimationFrame(scanFrame);

    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, [isScanning]);

  const handleManualEntry = () => {
    const qrCode = prompt("Enter QR code manually:");
    if (qrCode) {
      onScanSuccess(qrCode, gpsCoords?.latitude, gpsCoords?.longitude, gpsCoords?.accuracy);
      onClose();
    }
  };

  const handleClose = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }
    setIsScanning(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Scan QR Code</DialogTitle>
          <DialogDescription>Position the QR code in the camera view</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {enableGPS && (
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="h-4 w-4" />
              <span>
                GPS Status:{" "}
                {gpsStatus === "requesting" && (
                  <>
                    <Loader2 className="inline h-3 w-3 animate-spin" /> Requesting...
                  </>
                )}
                {gpsStatus === "granted" && <span className="text-green-600">✓ Located</span>}
                {gpsStatus === "denied" && <span className="text-amber-600">⚠ Unavailable</span>}
              </span>
            </div>
          )}

          <div className="relative bg-black rounded-lg overflow-hidden aspect-square">
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              playsInline
              muted
            />
            <canvas ref={canvasRef} className="hidden" />

            {/* Scanning overlay */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-48 h-48 border-2 border-green-400 rounded-lg opacity-75" />
            </div>

            {!isScanning && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-white" />
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Button onClick={handleManualEntry} variant="outline" className="w-full">
              Enter QR Code Manually
            </Button>
            <Button onClick={handleClose} variant="secondary" className="w-full">
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

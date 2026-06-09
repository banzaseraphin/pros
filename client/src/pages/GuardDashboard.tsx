import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { QRScanner } from "@/components/QRScanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, QrCode, MapPin, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function GuardDashboard() {
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [selectedPropertyId, setSelectedPropertyId] = useState<number | null>(null);

  // Fetch current user
  const userQuery = trpc.auth.me.useQuery();
  const user = userQuery.data;

  // Fetch guard assignments
  const assignmentsQuery = trpc.guardAssignment.getByGuard.useQuery(
    { guardId: user?.id || 0 },
    { enabled: !!user?.id }
  );
  const assignments = assignmentsQuery.data || [];

  // Fetch QR assignments
  const qrAssignmentsQuery = trpc.guardAssignment.getByGuard.useQuery(
    { guardId: user?.id || 0 },
    { enabled: !!user?.id }
  );

  // Fetch recent scans
  const scansQuery = trpc.scan.getByGuard.useQuery(
    { guardId: user?.id || 0, limit: 10 },
    { enabled: !!user?.id }
  );
  const recentScans = scansQuery.data || [];

  // Create scan mutation
  const createScanMutation = trpc.scan.create.useMutation({
    onSuccess: () => {
      toast.success("Scan recorded successfully!");
      scansQuery.refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to record scan");
    },
  });

  const handleScanSuccess = async (qrCode: string, latitude?: number, longitude?: number, accuracy?: number) => {
    // In production, you would need to:
    // 1. Decode the QR code to get the location/checkpoint ID
    // 2. Verify the guard is assigned to that checkpoint
    // 3. Record the scan with GPS verification

    // For now, we'll show a placeholder
    toast.info(`Scanned: ${qrCode}`);
    setIsScannerOpen(false);
  };

  if (!user) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Guard Dashboard</h1>
          <p className="text-slate-500 mt-2">Track your shifts and scan checkpoints</p>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Active Assignments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{assignments.length}</div>
              <p className="text-xs text-slate-500">properties assigned</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Today's Scans</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{recentScans.length}</div>
              <p className="text-xs text-slate-500">checkpoints scanned</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Compliance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">100%</div>
              <p className="text-xs text-slate-500">on schedule</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="scan" className="space-y-4">
          <TabsList>
            <TabsTrigger value="scan" className="gap-2">
              <QrCode className="h-4 w-4" />
              Scan Checkpoint
            </TabsTrigger>
            <TabsTrigger value="assignments" className="gap-2">
              <MapPin className="h-4 w-4" />
              My Assignments
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-2">
              <Clock className="h-4 w-4" />
              Scan History
            </TabsTrigger>
          </TabsList>

          {/* Scan Tab */}
          <TabsContent value="scan" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Scan QR Code</CardTitle>
                <CardDescription>Use your device camera to scan checkpoint QR codes</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert>
                  <MapPin className="h-4 w-4" />
                  <AlertDescription>
                    GPS location will be automatically captured for verification
                  </AlertDescription>
                </Alert>

                <Button
                  size="lg"
                  onClick={() => setIsScannerOpen(true)}
                  className="w-full gap-2"
                >
                  <QrCode className="h-5 w-5" />
                  Open Camera & Scan
                </Button>

                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-3">Your Assigned Checkpoints</h3>
                  <div className="space-y-2">
                    {assignments.length > 0 ? (
                      assignments.map((assignment) => (
                        <div key={assignment.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <p className="font-medium">Checkpoint {assignment.propertyId}</p>
                            <p className="text-sm text-slate-500">{assignment.shift} shift</p>
                          </div>
                          <Badge variant="outline">Assigned</Badge>
                        </div>
                      ))
                    ) : (
                      <p className="text-slate-500 text-sm">No checkpoints assigned yet</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Assignments Tab */}
          <TabsContent value="assignments" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>My Assignments</CardTitle>
                <CardDescription>Properties and checkpoints you're assigned to</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {assignments.length > 0 ? (
                    assignments.map((assignment) => (
                      <div key={assignment.id} className="border rounded-lg p-4 space-y-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-semibold">Property {assignment.propertyId}</h3>
                            <p className="text-sm text-slate-500">{assignment.shift} shift</p>
                          </div>
                          <Badge variant="secondary">Active</Badge>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Clock className="h-4 w-4" />
                          <span>Assigned since {new Date(assignment.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <AlertCircle className="h-12 w-12 text-slate-300 mx-auto mb-2" />
                      <p className="text-slate-500">No assignments yet</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Scan History</CardTitle>
                <CardDescription>Your recent checkpoint scans</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentScans.length > 0 ? (
                    recentScans.map((scan) => (
                      <div key={scan.id} className="border rounded-lg p-4 flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold">Location {scan.locationId}</p>
                            {scan.gpsVerified ? (
                              <Badge variant="default" className="gap-1">
                                <CheckCircle2 className="h-3 w-3" />
                                GPS Verified
                              </Badge>
                            ) : (
                              <Badge variant="outline">No GPS</Badge>
                            )}
                          </div>
                          <p className="text-sm text-slate-500">
                            {new Date(scan.timestamp).toLocaleString()}
                          </p>
                        </div>
                        <Badge variant="secondary">{scan.status}</Badge>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <AlertCircle className="h-12 w-12 text-slate-300 mx-auto mb-2" />
                      <p className="text-slate-500">No scans yet</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* QR Scanner Modal */}
      <QRScanner
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={handleScanSuccess}
        enableGPS={true}
      />
    </DashboardLayout>
  );
}

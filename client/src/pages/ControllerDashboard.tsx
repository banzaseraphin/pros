import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Settings, BarChart3, Users, MapPin } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function ControllerDashboard() {
  const [selectedCompanyId, setSelectedCompanyId] = useState<number | null>(null);
  const [newPropertyName, setNewPropertyName] = useState("");
  const [newPropertyType, setNewPropertyType] = useState("apartment");

  // Fetch companies
  const companiesQuery = trpc.company.list.useQuery();
  const companies = companiesQuery.data || [];

  // Fetch properties for selected company
  const propertiesQuery = trpc.property.list.useQuery(
    { companyId: selectedCompanyId || 0 },
    { enabled: !!selectedCompanyId }
  );
  const properties = propertiesQuery.data || [];

  // Mutations
  const createPropertyMutation = trpc.property.create.useMutation({
    onSuccess: () => {
      toast.success("Property created successfully");
      setNewPropertyName("");
      setNewPropertyType("apartment");
      propertiesQuery.refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to create property");
    },
  });

  const handleCreateProperty = async () => {
    if (!selectedCompanyId || !newPropertyName) {
      toast.error("Please fill in all fields");
      return;
    }

    createPropertyMutation.mutate({
      companyId: selectedCompanyId,
      name: newPropertyName,
      type: newPropertyType as any,
    });
  };

  if (!selectedCompanyId && companies.length > 0) {
    setSelectedCompanyId(companies[0].id);
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Controller Dashboard</h1>
          <p className="text-slate-500 mt-2">Manage properties, guards, and monitor patrol activity</p>
        </div>

        {/* Company Selection */}
        <Card>
          <CardHeader>
            <CardTitle>Select Company</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={String(selectedCompanyId)} onValueChange={(v) => setSelectedCompanyId(Number(v))}>
              <SelectTrigger>
                <SelectValue placeholder="Select a company" />
              </SelectTrigger>
              <SelectContent>
                {companies.map((company) => (
                  <SelectItem key={company.id} value={String(company.id)}>
                    {company.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="properties" className="space-y-4">
          <TabsList>
            <TabsTrigger value="properties" className="gap-2">
              <MapPin className="h-4 w-4" />
              Properties
            </TabsTrigger>
            <TabsTrigger value="guards" className="gap-2">
              <Users className="h-4 w-4" />
              Guards
            </TabsTrigger>
            <TabsTrigger value="reports" className="gap-2">
              <BarChart3 className="h-4 w-4" />
              Reports
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-2">
              <Settings className="h-4 w-4" />
              Settings
            </TabsTrigger>
          </TabsList>

          {/* Properties Tab */}
          <TabsContent value="properties" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Properties</h2>
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    New Property
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Property</DialogTitle>
                    <DialogDescription>Add a new property to your company</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="name">Property Name</Label>
                      <Input
                        id="name"
                        value={newPropertyName}
                        onChange={(e) => setNewPropertyName(e.target.value)}
                        placeholder="e.g., Downtown Office"
                      />
                    </div>
                    <div>
                      <Label htmlFor="type">Property Type</Label>
                      <Select value={newPropertyType} onValueChange={setNewPropertyType}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="apartment">Apartment</SelectItem>
                          <SelectItem value="hotel">Hotel</SelectItem>
                          <SelectItem value="mine">Mine</SelectItem>
                          <SelectItem value="farm">Farm</SelectItem>
                          <SelectItem value="office">Office</SelectItem>
                          <SelectItem value="warehouse">Warehouse</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button onClick={handleCreateProperty} disabled={createPropertyMutation.isPending}>
                      {createPropertyMutation.isPending ? "Creating..." : "Create Property"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {properties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          </TabsContent>

          {/* Guards Tab */}
          <TabsContent value="guards" className="space-y-4">
            <h2 className="text-xl font-semibold">Guards</h2>
            <Card>
              <CardContent className="pt-6">
                <p className="text-slate-500">Guard management features coming soon</p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-4">
            <h2 className="text-xl font-semibold">Reports</h2>
            <Card>
              <CardContent className="pt-6">
                <p className="text-slate-500">Report generation features coming soon</p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-4">
            <h2 className="text-xl font-semibold">Company Settings</h2>
            <Card>
              <CardContent className="pt-6">
                <p className="text-slate-500">Company settings and branding options coming soon</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}

function PropertyCard({ property }: { property: any }) {
  return (
    <Card className="hover:border-blue-500 transition-colors cursor-pointer">
      <CardHeader>
        <CardTitle className="text-lg">{property.name}</CardTitle>
        <CardDescription>{property.type}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 text-sm">
          {property.address && <p className="text-slate-600">{property.address}</p>}
          {property.city && <p className="text-slate-600">{property.city}, {property.state}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

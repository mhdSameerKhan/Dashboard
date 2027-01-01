import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, Building, MapPin, Briefcase, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getInitials } from '@/lib/utils';
import { CustomerTimeline } from '@/components/customers/CustomerTimeline';
import { MOCK_CUSTOMERS, MOCK_ACTIVITIES, type Customer } from '@/types/customer.types';

export default function CustomerProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<Customer | null>(null);

  // Fetch mock data on mount
  useEffect(() => {
    if (id) {
      const found = MOCK_CUSTOMERS.find(c => c.id === id);
      if (found) {
        setCustomer(found);
      } else {
        // Handle 404
        navigate('/customers', { replace: true });
      }
    }
  }, [id, navigate]);

  if (!customer) {
    return null; // or a loading spinner
  }

  // Filter mock activities for this customer
  const customerActivities = MOCK_ACTIVITIES.filter(a => a.customerId === customer.id);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out max-w-6xl mx-auto">
      
      {/* Top Navigation */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/customers')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-semibold tracking-tight">Customer Profile</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">Edit</Button>
          <Button>Log Activity</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Profile Card */}
        <div className="lg:col-span-1 space-y-6">
          <div className="rounded-xl border border-border bg-card shadow-sm p-6 flex flex-col items-center text-center">
            <Avatar className="h-24 w-24 border-4 border-background shadow-sm mb-4">
              <AvatarFallback className="bg-primary/10 text-primary text-2xl font-medium">
                {getInitials(`${customer.firstName} ${customer.lastName}`)}
              </AvatarFallback>
            </Avatar>
            <h2 className="text-xl font-bold">{customer.firstName} {customer.lastName}</h2>
            <p className="text-muted-foreground flex items-center gap-1 mt-1">
              <Building className="h-4 w-4" /> {customer.company}
            </p>

            <Badge 
              variant="secondary" 
              className="mt-4 bg-primary/10 text-primary hover:bg-primary/20"
            >
              {customer.status.toUpperCase()}
            </Badge>

            <div className="w-full border-t border-border mt-6 pt-6 flex justify-center gap-4">
              <Button variant="outline" size="icon" className="rounded-full">
                <Mail className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" className="rounded-full">
                <Phone className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card shadow-sm p-6">
            <h3 className="font-semibold mb-4">Contact Information</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Mail className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div className="flex flex-col">
                  <span className="text-sm font-medium">Email</span>
                  <a href={`mailto:${customer.email}`} className="text-sm text-primary hover:underline">
                    {customer.email}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div className="flex flex-col">
                  <span className="text-sm font-medium">Phone</span>
                  <a href={`tel:${customer.phone}`} className="text-sm text-primary hover:underline">
                    {customer.phone}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Briefcase className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div className="flex flex-col">
                  <span className="text-sm font-medium">Job Title</span>
                  <span className="text-sm text-muted-foreground">Not specified</span>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div className="flex flex-col">
                  <span className="text-sm font-medium">Location</span>
                  <span className="text-sm text-muted-foreground">Not specified</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-border">
              <h3 className="font-semibold mb-3">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {customer.tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="font-normal">
                    {tag}
                  </Badge>
                ))}
                <Button variant="ghost" size="sm" className="h-6 px-2 text-xs border border-dashed text-muted-foreground">
                  <Plus className="h-3 w-3 mr-1" /> Add
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Main Content (Tabs & Timeline) */}
        <div className="lg:col-span-2">
          <div className="rounded-xl border border-border bg-card shadow-sm p-2">
            <Tabs defaultValue="activity" className="w-full">
              <TabsList className="w-full justify-start border-b border-border rounded-none h-auto p-0 bg-transparent">
                <TabsTrigger 
                  value="activity"
                  className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-6 py-3 font-medium"
                >
                  Activity Timeline
                </TabsTrigger>
                <TabsTrigger 
                  value="notes"
                  className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-6 py-3 font-medium"
                >
                  Notes
                </TabsTrigger>
                <TabsTrigger 
                  value="deals"
                  className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-6 py-3 font-medium"
                >
                  Deals
                </TabsTrigger>
              </TabsList>
              
              <div className="p-6">
                <TabsContent value="activity" className="m-0 focus-visible:outline-none">
                  <CustomerTimeline activities={customerActivities} />
                </TabsContent>
                
                <TabsContent value="notes" className="m-0 focus-visible:outline-none">
                  <div className="text-center py-12 text-muted-foreground bg-muted/30 rounded-xl border border-dashed border-border">
                    <StickyNote className="h-8 w-8 mx-auto mb-3 text-muted-foreground/50" />
                    <p>No notes have been added yet.</p>
                    <Button variant="link" className="mt-2">Add your first note</Button>
                  </div>
                </TabsContent>
                
                <TabsContent value="deals" className="m-0 focus-visible:outline-none">
                  <div className="text-center py-12 text-muted-foreground bg-muted/30 rounded-xl border border-dashed border-border">
                    <p>No active deals associated with this customer.</p>
                    <Button variant="outline" className="mt-4">Create Deal</Button>
                  </div>
                </TabsContent>
              </div>
            </Tabs>
          </div>
        </div>

      </div>
    </div>
  );
}

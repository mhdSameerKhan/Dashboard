import { useState, useMemo } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { CustomerTable } from '@/components/customers/CustomerTable';
import { CustomerDialog } from '@/components/customers/CustomerDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, UserPlus } from 'lucide-react';
import type { Customer } from '@/types/customer.types';
import { MOCK_CUSTOMERS } from '@/types/customer.types';
import { useAuth } from '@/contexts/AuthContext';
import { hasPermission } from '@/config/permissions';

export default function CustomersList() {
  const { user } = useAuth();
  const canCreate = hasPermission(user?.role, 'contacts:create');

  // State
  const [customers, setCustomers] = useState<Customer[]>(MOCK_CUSTOMERS);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  // Filtering
  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      // Search logic
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch = 
        customer.firstName.toLowerCase().includes(searchLower) ||
        customer.lastName.toLowerCase().includes(searchLower) ||
        customer.company.toLowerCase().includes(searchLower) ||
        customer.email.toLowerCase().includes(searchLower);
        
      if (!matchesSearch) return false;

      // Status filter logic
      if (statusFilter !== 'all' && customer.status !== statusFilter) return false;

      return true;
    });
  }, [customers, searchTerm, statusFilter]);

  // Handlers
  const handleAddClick = () => {
    setSelectedCustomer(null);
    setIsDialogOpen(true);
  };

  const handleEditClick = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsDialogOpen(true);
  };

  const handleDelete = (customer: Customer) => {
    if (window.confirm(`Are you sure you want to delete ${customer.firstName} ${customer.lastName}?`)) {
      setCustomers(customers.filter(c => c.id !== customer.id));
    }
  };

  const handleSaveCustomer = async (data: Partial<Customer>) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    if (selectedCustomer) {
      // Update existing
      setCustomers(customers.map(c => 
        c.id === selectedCustomer.id 
          ? { ...c, ...data, updatedAt: new Date().toISOString() } as Customer 
          : c
      ));
    } else {
      // Create new
      const newCustomer: Customer = {
        id: `c${Date.now()}`,
        firstName: data.firstName || '',
        lastName: data.lastName || '',
        email: data.email || '',
        phone: data.phone || '',
        company: data.company || '',
        status: data.status || 'lead',
        tags: data.tags || [],
        lastContactedAt: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setCustomers([newCustomer, ...customers]);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <PageHeader
          title="Customers"
          description="Manage your contacts, leads, and clients."
        />
        {canCreate && (
          <Button onClick={handleAddClick}>
            <UserPlus className="mr-2 h-4 w-4" />
            Add Customer
          </Button>
        )}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 bg-card p-4 rounded-xl border shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search customers by name, company, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 w-full sm:max-w-md"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Filter Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="lead">Lead</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="churned">Churned</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Data Table */}
      <CustomerTable 
        customers={filteredCustomers}
        onEdit={handleEditClick}
        onDelete={handleDelete}
      />

      {/* Dialog */}
      <CustomerDialog 
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        customer={selectedCustomer}
        onSubmit={handleSaveCustomer}
      />
    </div>
  );
}

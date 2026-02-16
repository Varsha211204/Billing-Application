import { createContext, useContext, useMemo, useState, useEffect } from "react";
import type { ReactNode } from "react";
import { nanoid } from "nanoid/non-secure";
import type { Loan, RecoveryItem } from "../types/loan";
import type { User, UserRole } from "../types/user";



export type Invoice = {
  id: string;
  customerId: string;
  date: string;
  amount: number;
  paid: number;
  status: "paid" | "pending" | "partial";
};

export type Customer = {
  id: string;
  customerId: string; // Auto-generated customer ID
  name: string;
  phone: string;

  email: string;
  address: string;
  city?: string;
  state?: string;
  pincode?: string;
  gstTaxId?: string; // Only for Business type
  panNumber?: string;
  creditLimit: number; // Admin only
  creditUsed: number;
  isBlocked: boolean; // Admin only
  purchaseHistory: Invoice[];
  creditRewards: number;
  loans: Loan[];

  // Point of Contact

  alternatePhone?: string;

  // Audit fields
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
};

export type { UserRole };

type Product = {
  id: string;
  name: string;
  revenue: number;
  price?: number;
  gst?: string;
  hsn?: string;
  stockQty?: number;
};

type DashboardContextValue = {
  customers: Customer[];
  deletedCustomers: Customer[];
  totalRevenue: number;
  totalRecovered: number;
  products: Product[];
  users: User[];
  userRole: UserRole;
  userProfile: any; // Using any for simplicity as per current snippet usage, ideally strict typed
  setUserProfile: (profile: any) => void;
  setUserRole: (role: UserRole) => void;
  addCustomer: (customer: Omit<Customer, "id" | "customerId">) => string;
  updateCustomer: (id: string, customer: Partial<Customer>) => void;
  removeCustomer: (id: string) => void;
  restoreCustomer: (id: string) => void;
  addRevenue: (amount: number) => void;
  addRecovery: (loanId: string, recoveryData: Omit<RecoveryItem, "id">) => void;
  updateProductRevenue: (id: string, revenue: number) => void;
  addInvoice: (customerId: string, invoice: Omit<Invoice, "id">) => void;
  addLoan: (customerId: string, loan: Omit<Loan, "id">) => string;
  addUser: (user: Omit<User, "id" | "createdAt" | "roleId">) => void;
  updateUser: (id: string, user: Partial<User>) => void;
  deleteUser: (id: string) => void;
};

const DashboardContext = createContext<DashboardContextValue | undefined>(
  undefined
);

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [userRole, setUserRole] = useState<UserRole>("Admin");

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem("customers");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse customers from localStorage", e);
      }
    }
    return [
      {
        id: nanoid(),
        customerId: "CUST001",
        name: "Kruthika",
        phone: "+91 8973500889",
        alternatePhone: "",
        email: "ksk123@gmail.com",
        address: "123 Main Street",
        city: "CityName",
        state: "StateName",
        pincode: "123456",
        creditLimit: 50000,
        creditUsed: 0,
        isBlocked: false,
        purchaseHistory: [],
        creditRewards: 0,
        loans: [],
      },
      {
        id: nanoid(),
        customerId: "CUST002",
        name: "ABC Business Ltd",
        phone: "+91 9876543211",
        email: "contact@abcconstruction.com",
        address: "456 Business Park",
        city: "CityName",
        state: "StateName",
        pincode: "654321",
        gstTaxId: "GST123456789",
        panNumber: "ABCDE1234F",
        creditLimit: 200000,
        creditUsed: 50000,
        isBlocked: false,
        purchaseHistory: [],
        creditRewards: 500,
        loans: [],
      },
    ];
  });

  const [totalRevenue, setTotalRevenue] = useState<number>(() => {
    const saved = localStorage.getItem("totalRevenue");
    return saved ? parseFloat(saved) : 0;
  });

  const [totalRecovered, setTotalRecovered] = useState<number>(() => {
    const saved = localStorage.getItem("totalRecovered");
    return saved ? parseFloat(saved) : 0;
  });

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem("users");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse users from localStorage", e);
      }
    }
    return [
      {
        id: nanoid(),
        salutation: "Mr",
        firstName: "Admin",
        lastName: "User",
        email: "admin@billingapp.com",
        phone: "+91 9876543210",
        roleId: "STAFF-000001",
        status: "Active",
        address: "123 Business Street",
        city: "City",
        state: "State",
        pincode: "123456",
        createdAt: new Date().toISOString(),
      }
    ];
  });

  // Save state to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("customers", JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem("users", JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem("totalRevenue", totalRevenue.toString());
  }, [totalRevenue]);

  useEffect(() => {
    localStorage.setItem("totalRecovered", totalRecovered.toString());
  }, [totalRecovered]);


  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem("products");
    return saved
      ? JSON.parse(saved).map((p: any) => ({
        id: p.id,
        name: p.name,
        revenue: parseFloat(p.taxableAmount) || 0,
        price: parseFloat(p.price) || 0,
        gst: p.gst || "0",
        hsn: p.hsn || "",
        stockQty: typeof p.stockQty === 'number' ? p.stockQty : undefined
      }))
      : [
        { id: "P001", name: "Product 1", revenue: 470000, price: 500, gst: "18", hsn: "1234" },
        { id: "P002", name: "Product 2", revenue: 310000, price: 1000, gst: "12", hsn: "5678" },
        { id: "P003", name: "Product 3", revenue: 140000, price: 1500, gst: "5", hsn: "9012" },
      ];
  });

  // Listen for product updates from Product Management
  useEffect(() => {
    const handleStorageChange = () => {
      const saved = localStorage.getItem("products");
      if (saved) {
        const parsedProducts = JSON.parse(saved).map((p: any) => ({
          id: p.id,
          name: p.name,
          revenue: parseFloat(p.taxableAmount) || 0,
          price: parseFloat(p.price) || 0,
          gst: p.gst || "0",
          hsn: p.hsn || "",
          stockQty: typeof p.stockQty === 'number' ? p.stockQty : undefined
        }));
        setProducts(parsedProducts);
      }
    };

    window.addEventListener('storage', handleStorageChange);

    // Poll for updates every 2 seconds to catch same-tab changes
    const interval = setInterval(() => {
      handleStorageChange();
    }, 2000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  const [userProfile, setUserProfile] = useState({
    name: "Admin User",
    email: "admin@billingapp.com",
    mobileNumber: "+91 9876543210",
    alternateMobileNumber: "",
    address: "123 Business Street",
    city: "City",
    state: "State",
    pincode: "123456",
  });

  const [deletedCustomers, setDeletedCustomers] = useState<Customer[]>([]);

  const generateCustomerId = () => {
    if (customers.length === 0) return "CUST001";
    const maxId = customers.reduce((max, customer) => {
      const idPart = parseInt(customer.customerId.replace("CUST", ""), 10);
      return isNaN(idPart) ? max : Math.max(max, idPart);
    }, 0);
    return `CUST${String(maxId + 1).padStart(3, "0")}`;
  };

  const addCustomer = (customer: Omit<Customer, "id" | "customerId">) => {
    const id = nanoid();
    const newCustomer: Customer = {
      ...customer,
      id,
      customerId: generateCustomerId(),
      creditLimit: customer.creditLimit || 0,
      creditUsed: customer.creditUsed || 0,
      city: customer.city || "",
      state: customer.state || "",
      pincode: customer.pincode || "",
      isBlocked: customer.isBlocked || false,
      purchaseHistory: customer.purchaseHistory || [],
      creditRewards: customer.creditRewards || 0,
      loans: customer.loans || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: userProfile?.name || "Admin",
    };

    setCustomers((prev) => [newCustomer, ...prev]);
    return id;
  };

  const updateCustomer = (id: string, updates: Partial<Customer>) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c))
    );
  };

  const removeCustomer = (id: string) => {
    const customerToDelete = customers.find((c) => c.id === id);
    if (customerToDelete) {
      setDeletedCustomers((prev) => [customerToDelete, ...prev]);
      setCustomers((prev) => prev.filter((c) => c.id !== id));
    }
  };

  const restoreCustomer = (id: string) => {
    const customerToRestore = deletedCustomers.find((c) => c.id === id);
    if (customerToRestore) {
      setCustomers((prev) => [customerToRestore, ...prev]);
      setDeletedCustomers((prev) => prev.filter((c) => c.id !== id));
    }
  };

  const addRevenue = (amount: number) => {
    setTotalRevenue((prev) => prev + amount);
  };

  const addRecovery = (loanId: string, recoveryData: Omit<RecoveryItem, "id">) => {
    const amount = recoveryData.amount;
    const recoveryWithId: RecoveryItem = { ...recoveryData, id: nanoid() };

    setTotalRecovered((prev) => prev + amount);

    setCustomers((prevCustomers) =>
      prevCustomers.map((customer) => {
        const hasLoan = customer.loans.some((l) => l.id === loanId);
        if (hasLoan) {
          return {
            ...customer,
            loans: customer.loans.map((loan) => {
              if (loan.id === loanId) {
                const newRecovered = (loan.recoveredAmount || 0) + amount;
                const isFullyPaid = newRecovered >= loan.amount;
                return {
                  ...loan,
                  recoveredAmount: newRecovered,
                  status: isFullyPaid ? "paid" : "active",
                  recoveryHistory: [...(loan.recoveryHistory || []), recoveryWithId],
                };
              }
              return loan;
            }),
          };
        }
        return customer;
      })
    );
  };

  const updateProductRevenue = (id: string, revenue: number) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, revenue } : p))
    );
  };

  const addInvoice = (customerId: string, invoice: Omit<Invoice, "id">) => {
    const invoiceWithId: Invoice = { ...invoice, id: nanoid() };
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customerId
          ? {
            ...c,
            purchaseHistory: [...c.purchaseHistory, invoiceWithId],
            creditUsed:
              invoice.status === "pending" || invoice.status === "partial"
                ? c.creditUsed + (invoice.amount - invoice.paid)
                : c.creditUsed,
          }
          : c
      )
    );
  };

  const addLoan = (customerId: string, loan: Omit<Loan, "id">) => {
    const loanWithId: Loan = { ...loan, id: nanoid() };

    console.log('addLoan called with customerId:', customerId);
    console.log('Loan to add:', loanWithId);

    // Add loan amount to total recovered - REMOVED as per requirements
    // setTotalRecovered((prev) => prev + loan.amount);

    // Add loan to customer
    setCustomers((prev) => {
      const updated = prev.map((c) =>
        c.id === customerId
          ? {
            ...c,
            loans: [...c.loans, loanWithId],
          }
          : c
      );
      console.log('Updated customers after adding loan:', updated);
      return updated;
    });

    console.log('addLoan completed');
    return loanWithId.id;
  };

  const addUser = (userData: Omit<User, "id" | "createdAt" | "roleId">) => {
    const randomId = Math.floor(100000 + Math.random() * 900000);
    const newUser: User = {
      ...userData,
      id: nanoid(),
      roleId: `STAFF-${randomId}`,
      createdAt: new Date().toISOString(),
    };
    setUsers((prev) => [newUser, ...prev]);
  };

  const updateUser = (id: string, updates: Partial<User>) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, ...updates } : u))
    );
  };

  const deleteUser = (id: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
  };

  const value = useMemo(
    () => ({
      customers,
      deletedCustomers,
      totalRevenue,
      totalRecovered,
      products,
      userRole,
      userProfile,
      users,
      setUserProfile,
      setUserRole,
      addCustomer,
      updateCustomer,
      removeCustomer,
      restoreCustomer,
      addRevenue,
      addRecovery,
      updateProductRevenue,
      addInvoice,
      addLoan,
      addUser,
      updateUser,
      deleteUser,
    }),
    [customers, deletedCustomers, totalRevenue, totalRecovered, products, userRole, userProfile, users]
  );

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard must be used inside DashboardProvider");
  return ctx;
}
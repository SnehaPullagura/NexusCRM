import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { organizationService } from '../../services/organizationService';
import {
  Organization,
  OrganizationCreatePayload,
  OrganizationDetail,
} from '../../types/organization';

interface OrganizationContextType {
  currentOrganization: OrganizationDetail | null;
  organizations: Organization[];
  isLoading: boolean;
  switchOrganization: (orgId: string) => Promise<void>;
  createOrganization: (payload: OrganizationCreatePayload) => Promise<OrganizationDetail>;
  refreshOrganizations: () => Promise<void>;
  hasPermission: (permission: string) => boolean;
}

const OrganizationContext = createContext<OrganizationContextType | undefined>(undefined);

export const OrganizationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [currentOrganization, setCurrentOrganization] = useState<OrganizationDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchOrganizations = async () => {
    if (!isAuthenticated) {
      setOrganizations([]);
      setCurrentOrganization(null);
      return;
    }

    setIsLoading(true);
    try {
      const orgs = await organizationService.listMyOrganizations();
      setOrganizations(orgs);

      // If user has organizations, pick active one or default to first
      if (orgs.length > 0) {
        const savedOrgId = localStorage.getItem('nexuscrm_org_id');
        const targetOrg = orgs.find((o) => o.id === savedOrgId) || orgs[0];
        localStorage.setItem('nexuscrm_org_id', targetOrg.id);

        const details = await organizationService.getOrganization(targetOrg.id);
        setCurrentOrganization(details);
      } else {
        // Automatically provision initial organization for new users
        try {
          const defaultName = `${user?.first_name || 'My'}'s Workspace`;
          const created = await organizationService.createOrganization({
            name: defaultName,
            currency: 'USD',
            timezone: 'UTC',
          });
          setOrganizations([created]);
          setCurrentOrganization(created);
          localStorage.setItem('nexuscrm_org_id', created.id);
        } catch (e) {
          console.error('Failed to auto-create default workspace:', e);
        }
      }
    } catch (err) {
      console.error('Error fetching organizations:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganizations();
  }, [isAuthenticated, user?.id]);

  const switchOrganization = async (orgId: string) => {
    setIsLoading(true);
    try {
      const details = await organizationService.getOrganization(orgId);
      setCurrentOrganization(details);
      localStorage.setItem('nexuscrm_org_id', details.id);
    } finally {
      setIsLoading(false);
    }
  };

  const createOrganization = async (payload: OrganizationCreatePayload): Promise<OrganizationDetail> => {
    setIsLoading(true);
    try {
      const created = await organizationService.createOrganization(payload);
      await fetchOrganizations();
      setCurrentOrganization(created);
      localStorage.setItem('nexuscrm_org_id', created.id);
      return created;
    } finally {
      setIsLoading(false);
    }
  };

  const hasPermission = (permission: string): boolean => {
    if (!currentOrganization) return false;
    if (currentOrganization.current_user_role === 'Owner') return true;
    return currentOrganization.current_user_permissions?.includes(permission) || false;
  };

  return (
    <OrganizationContext.Provider
      value={{
        currentOrganization,
        organizations,
        isLoading,
        switchOrganization,
        createOrganization,
        refreshOrganizations: fetchOrganizations,
        hasPermission,
      }}
    >
      {children}
    </OrganizationContext.Provider>
  );
};

export const useOrganization = (): OrganizationContextType => {
  const context = useContext(OrganizationContext);
  if (!context) {
    throw new Error('useOrganization must be used within an OrganizationProvider');
  }
  return context;
};

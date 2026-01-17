// utils/permissionUtils.ts
export const checkPermission = (
    module: string,
    action: 'view' | 'add' | 'edit' | 'delete'
): boolean => {
    const user = JSON.parse(sessionStorage.getItem("AdminData") || '{}');
    const role = user?.role;
    const permissions = user?.permissions;

    // Admin has full access
    if (role === 'ADMIN') return true;

    // Subadmin: check if permission exists
    return permissions?.[module]?.[action] === true;
};

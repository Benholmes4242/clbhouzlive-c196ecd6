/** The app's own business account. It can never be deleted from the app: no
 * screen offers it and useDeleteBusiness refuses it before the server call.
 * The server holds its own guard; this id is the only client-side source. */
export const CLBHOUZ_BUSINESS_ID = 'b54c35bf-caa8-4d4f-bd38-e0de8c80ecd7';

export const isProtectedBusiness = (id: string | null | undefined) => id === CLBHOUZ_BUSINESS_ID;

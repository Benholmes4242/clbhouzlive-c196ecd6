/** Brief 106 provenance uses only the existing connection row, never membership identity. */
import React from 'react';
import { footerCopy } from '../handicapTab106Rules';
import '../profileHandicap106.css';
interface Props {provider?:string|null;lastSyncedAt?:string|null}
export const HandicapFooter:React.FC<Props> = ({provider,lastSyncedAt}) => <footer className="ph106-footer">{footerCopy(provider,lastSyncedAt)}</footer>;
export default HandicapFooter;

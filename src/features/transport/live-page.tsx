import {queryOptions,useSuspenseQuery} from '@tanstack/react-query';
import {getWorkspace} from './server.functions';
import {WorkspaceProvider} from './workspace';
import {Dashboard,type View} from './dashboard';
export const workspaceQuery=queryOptions({queryKey:['transport-workspace'],queryFn:()=>getWorkspace(),staleTime:10000});
export function LivePage({view='overview'}:{view?:View}){const {data}=useSuspenseQuery(workspaceQuery);return <WorkspaceProvider initial={data}><Dashboard view={view}/></WorkspaceProvider>;}

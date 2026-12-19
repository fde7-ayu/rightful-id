import { BuildingIcon, CrownIcon, FolderIcon } from "./icons";
import type { OrgMembership, ProjectMembership, UserAccess } from "@/lib/db";

/** Renders the user's IAM roles, organization memberships and project roles.
 *  Pure presentational — data is fetched server-side and passed in. */
export function AccessView({ access }: { access: UserAccess }) {
  const hasAnything =
    access.iamRoles.length > 0 ||
    access.orgMemberships.length > 0 ||
    access.projectMemberships.length > 0;

  if (!hasAnything) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-slate-200 p-10 text-center">
        <p className="text-sm font-medium text-slate-500">
          You are not a member of any organization or project yet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {access.iamRoles.length > 0 && (
        <section>
          <h2 className="text-lg font-bold text-slate-900">Instance roles</h2>
          <p className="mt-1 text-sm text-slate-500">
            Instance-level administrator roles for the whole Rightful ID identity.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {access.iamRoles.map((role) => (
              <span
                key={role.roleKey}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-400 to-pink-500 px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-white shadow-md shadow-pink-500/20"
              >
                <CrownIcon className="h-4 w-4" />
                {humanizeRole(role.roleKey)}
              </span>
            ))}
          </div>
        </section>
      )}

      {access.orgMemberships.length > 0 && (
        <section>
          <h2 className="text-lg font-bold text-slate-900">Organizations</h2>
          <p className="mt-1 text-sm text-slate-500">Organizations you belong to.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {access.orgMemberships.map((org) => (
              <OrgCard key={org.orgId} org={org} />
            ))}
          </div>
        </section>
      )}

      {access.projectMemberships.length > 0 && (
        <section>
          <h2 className="text-lg font-bold text-slate-900">Projects</h2>
          <p className="mt-1 text-sm text-slate-500">Projects and roles you have access to.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {access.projectMemberships.map((project) => (
              <ProjectCard key={project.projectId} project={project} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function humanizeRole(key: string): string {
  return key
    .toLowerCase()
    .split(/[_\s]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function OrgCard({ org }: { org: OrgMembership }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-pink-200 hover:shadow-md">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-fuchsia-600 text-white">
          <BuildingIcon className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-slate-900">{org.orgName}</p>
          {org.orgDomain && <p className="truncate text-xs text-slate-400">{org.orgDomain}</p>}
        </div>
      </div>
      {org.roles.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {org.roles.map((role) => (
            <span
              key={role.roleKey}
              className="rounded-full bg-pink-50 px-3 py-1 text-xs font-semibold text-pink-600"
            >
              {humanizeRole(role.roleKey)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function ProjectCard({ project }: { project: ProjectMembership }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-purple-200 hover:shadow-md">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white">
          <FolderIcon className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-slate-900">{project.projectName}</p>
          <p className="truncate font-mono text-[10px] text-slate-400">{project.projectId}</p>
        </div>
      </div>
      {project.roles.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.roles.map((role) => (
            <span
              key={role.roleKey}
              className="rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-600"
              title={role.displayName ?? undefined}
            >
              {humanizeRole(role.displayName ?? role.roleKey)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
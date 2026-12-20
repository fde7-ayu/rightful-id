import { BuildingIcon, CrownIcon, FolderIcon, KeyIcon } from "./icons";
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
      <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-black/[0.12] bg-[#f6f6f4]/60 px-6 py-20 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#161615]/40 shadow-[0_1px_2px_rgba(22,22,21,0.05)]">
          <KeyIcon className="h-7 w-7" />
        </span>
        <div>
          <p className="text-sm font-semibold text-[#0a0a0a]">No organizations or projects yet</p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#161615]/50">
            You are not a member of any organization or project yet. Once you are
            added, your roles will appear here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {access.iamRoles.length > 0 && (
        <section aria-label="Instance roles">
          <SectionHeading
            title="Instance roles"
            subtitle="Instance-level administrator roles for the whole Rightful ID identity."
          />
          <div className="mt-4 flex flex-wrap gap-2">
            {access.iamRoles.map((role) => (
              <span
                key={role.roleKey}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0a0a0a] px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-white shadow-[0_2px_8px_rgba(10,10,10,0.22)] transition hover:bg-[#17171c]"
              >
                <CrownIcon className="h-4 w-4 text-[#13694b]" />
                {humanizeRole(role.roleKey)}
              </span>
            ))}
          </div>
        </section>
      )}

      {access.orgMemberships.length > 0 && (
        <section aria-label="Organizations">
          <SectionHeading title="Organizations" subtitle="Organizations you belong to." />
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {access.orgMemberships.map((org) => (
              <OrgCard key={org.orgId} org={org} />
            ))}
          </div>
        </section>
      )}

      {access.projectMemberships.length > 0 && (
        <section aria-label="Projects">
          <SectionHeading title="Projects" subtitle="Projects and roles you have access to." />
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {access.projectMemberships.map((project) => (
              <ProjectCard key={project.projectId} project={project} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function SectionHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div>
      <h2 className="text-base font-bold tracking-tight text-[#0a0a0a] md:text-lg">{title}</h2>
      {subtitle && <p className="mt-1 max-w-xl text-sm text-[#161615]/55">{subtitle}</p>}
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

const cardCls =
  "flex flex-col rounded-3xl border border-black/[0.08] bg-white p-5 shadow-[0_1px_2px_rgba(22,22,21,0.04)] transition hover:-translate-y-0.5 hover:border-black/[0.14] hover:shadow-[0_10px_28px_-12px_rgba(22,22,21,0.16)]";

function OrgCard({ org }: { org: OrgMembership }) {
  return (
    <div className={cardCls}>
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#17171c] to-[#13694b] text-white shadow-[0_2px_8px_rgba(19,105,75,0.25)]">
          <BuildingIcon className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-[#0a0a0a]" title={org.orgName}>
            {org.orgName}
          </p>
          {org.orgDomain && (
            <p className="mt-0.5 truncate text-xs text-[#161615]/45">{org.orgDomain}</p>
          )}
        </div>
      </div>
      {org.roles.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-black/[0.06] pt-3.5">
          {org.roles.map((role) => (
            <span
              key={role.roleKey}
              className="rounded-full bg-[#e7f3ee] px-3 py-1 text-xs font-semibold text-[#13694b]"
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
    <div className={cardCls}>
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5b4bd6] to-[#8b5cf6] text-white shadow-[0_2px_8px_rgba(91,75,214,0.25)]">
          <FolderIcon className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-[#0a0a0a]" title={project.projectName}>
            {project.projectName}
          </p>
          <p className="mt-0.5 truncate font-mono text-[10px] text-[#161615]/40">{project.projectId}</p>
        </div>
      </div>
      {project.roles.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-black/[0.06] pt-3.5">
          {project.roles.map((role) => (
            <span
              key={role.roleKey}
              className="rounded-full bg-[#f1efff] px-3 py-1 text-xs font-semibold text-[#5b4bd6]"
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
import { BuildingIcon, CrownIcon, ExternalLinkIcon, FolderIcon, KeyIcon, MonitorIcon } from "./icons";
import type { AppAccess, OrgMembership, ProjectMembership, RoleAssignment, UserAccess } from "@/lib/zitadel-types";

/** Renders the user's IAM roles, organization memberships, project roles and
 *  the apps they can launch. Pure presentational — data is fetched server-side. */
export function AccessView({ access, apps }: { access: UserAccess; apps: AppAccess[] }) {
  const hasAnything =
    access.iamRoles.length > 0 ||
    access.orgMemberships.length > 0 ||
    access.projectMemberships.length > 0 ||
    apps.length > 0;

  if (!hasAnything) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-line bg-surface px-6 py-16 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-surface text-fg-muted shadow-low">
          <KeyIcon className="h-7 w-7" />
        </span>
        <div>
          <p className="text-sm font-semibold text-fg">No organizations or projects yet</p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-fg-muted">
            You do not have any roles yet. When an administrator gives you access to an organization or project, it will appear here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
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
                className="inline-flex items-center gap-1.5 rounded-full bg-inverted px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-on-inverted shadow-low transition hover:bg-inverted/90"
              >
                <CrownIcon className="h-4 w-4 text-accent-fg" />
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

      {apps.length > 0 && (
        <section aria-label="Apps">
          <SectionHeading
            title={`Apps${apps.length > 1 ? ` · ${apps.length}` : ""}`}
            subtitle="Applications in the projects you belong to. Open one and you're taken straight in — you're already signed in."
          />
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {apps.map((app) => (
              <AppCard key={app.appId} app={app} />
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
      <h2 className="text-base font-semibold tracking-tight text-fg md:text-lg">{title}</h2>
      {subtitle && <p className="mt-1 max-w-xl text-sm text-fg-muted">{subtitle}</p>}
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
  "flex flex-col rounded-xl border border-line bg-surface p-5 shadow-low";

function OrgCard({ org }: { org: OrgMembership }) {
  return (
    <div className={cardCls}>
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-muted text-accent-fg">
          <BuildingIcon className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-fg" title={org.orgName}>
            {org.orgName}
          </p>
          {org.orgDomain && (
            <p className="mt-0.5 truncate text-xs text-fg-muted">{org.orgDomain}</p>
          )}
        </div>
      </div>
      {org.roles.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-line pt-3.5">
          {org.roles.map((role) => (
            <span
              key={role.roleKey}
              className="rounded-full bg-ok-muted px-3 py-1 text-xs font-semibold text-accent-fg"
            >
              {humanizeRole(role.roleKey)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function RoleChips({ label, roles, tone }: { label: string; roles: RoleAssignment[]; tone: "accent" | "neutral" }) {
  if (roles.length === 0) return null;
  const chip =
    tone === "accent"
      ? "rounded-full bg-accent-muted px-2.5 py-0.5 text-xs font-semibold text-accent-fg"
      : "rounded-full border border-line bg-muted px-2.5 py-0.5 text-xs font-semibold text-fg-muted";
  return (
    <div>
      <p className="text-xs font-medium text-fg-muted">{label}</p>
      <ul className="mt-1.5 flex flex-wrap gap-1.5">
        {roles.map((role) => (
          <li key={role.roleKey} className={chip} title={role.roleKey}>
            {humanizeRole(role.displayName ?? role.roleKey)}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ProjectCard({ project }: { project: ProjectMembership }) {
  return (
    <div className={cardCls}>
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-muted text-accent-fg">
          <FolderIcon className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-fg" title={project.projectName}>
            {project.projectName}
          </p>
          {project.orgName && <p className="mt-0.5 truncate text-xs text-fg-muted">{project.orgName}</p>}
        </div>
      </div>
      {(project.roles.length > 0 || project.adminRoles.length > 0) && (
        <div className="mt-4 space-y-3 border-t border-line pt-3.5">
          <RoleChips label="Roles" roles={project.roles} tone="accent" />
          <RoleChips label="Project administration" roles={project.adminRoles} tone="neutral" />
        </div>
      )}
    </div>
  );
}

function AppCard({ app }: { app: AppAccess }) {
  const host = (() => {
    try {
      return new URL(app.launchUrl).host;
    } catch {
      return app.launchUrl;
    }
  })();
  return (
    <a
      href={app.launchUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`${cardCls} group transition hover:border-line-strong hover:shadow-med`}
      title={`Open ${app.appName}`}
      aria-label={`Open ${app.appName} (opens in a new tab)`}
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-muted text-accent-fg">
          <MonitorIcon className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-fg" title={app.appName}>
            {app.appName}
          </p>
          <p className="mt-0.5 truncate text-xs text-fg-muted" title={app.projectName}>
            {app.projectName}
          </p>
        </div>
        <ExternalLinkIcon className="mt-1 h-4 w-4 shrink-0 text-fg-subtle transition group-hover:text-accent-fg" />
      </div>
      <div className="mt-4 flex items-center gap-1.5 border-t border-line pt-3.5">
        <span className="truncate font-mono text-xs text-fg-muted" title={app.launchUrl}>
          {host}
        </span>
      </div>
    </a>
  );
}
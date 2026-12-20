import { ArrowRightIcon, BuildingIcon, CrownIcon, FolderIcon, GridIcon, KeyIcon } from "./icons";
import type { AppAccess, OrgMembership, ProjectMembership, RoleAssignment, UserAccess } from "@/lib/zitadel-types";
import { brandText, Card, CardHeader, EmptyState, humanizeRole, StatTile, StatusPill, tableCls } from "./ui";

/** Renders the user's instance roles, organization memberships, project roles
 *  and the apps they can launch. Pure presentational: data is fetched
 *  server-side. Names from the API pass through brandText for display. */
export function AccessView({ access, apps }: { access: UserAccess; apps: AppAccess[] }) {
  const hasAnything =
    access.iamRoles.length > 0 ||
    access.orgMemberships.length > 0 ||
    access.projectMemberships.length > 0 ||
    apps.length > 0;

  if (!hasAnything) {
    return (
      <Card padded={false}>
        <EmptyState icon={<KeyIcon className="h-5 w-5" />} title="No organizations or projects yet" className="!py-16">
          You do not have any roles yet. When an administrator gives you access to an organization or project, it will
          appear here.
        </EmptyState>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* overview tiles */}
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4">
        <StatTile icon={<GridIcon className="h-[18px] w-[18px]" />} tone="accent" label="Apps" value={apps.length} hint="Ready to open" />
        <StatTile
          icon={<FolderIcon className="h-[18px] w-[18px]" />}
          label="Projects"
          value={access.projectMemberships.length}
          hint="With a role for you"
        />
        <StatTile
          icon={<BuildingIcon className="h-[18px] w-[18px]" />}
          label="Organizations"
          value={access.orgMemberships.length}
          hint="You belong to"
        />
        <StatTile
          icon={<CrownIcon className="h-[18px] w-[18px]" />}
          tone={access.iamRoles.length > 0 ? "warn" : "neutral"}
          label="Instance roles"
          value={access.iamRoles.length > 0 ? access.iamRoles.length : "None"}
          hint={access.iamRoles.length > 0 ? "Administrator access" : "Standard member"}
        />
      </div>

      {apps.length > 0 && (
        <Card padded={false} labelledBy="apps-title">
          <CardHeader
            id="apps-title"
            title={<TitleWithCount title="Apps" count={apps.length} />}
            description="Applications in the projects you belong to. Open one and you go straight in, already signed in."
          />
          <div className="grid gap-3 p-5 sm:grid-cols-2 sm:p-6 xl:grid-cols-3">
            {apps.map((app) => (
              <AppCard key={app.appId} app={app} />
            ))}
          </div>
        </Card>
      )}

      {access.projectMemberships.length > 0 && (
        <Card padded={false} labelledBy="projects-title">
          <CardHeader
            id="projects-title"
            title={<TitleWithCount title="Projects" count={access.projectMemberships.length} />}
            description="Projects you have access to and your roles in each."
          />
          <table className={tableCls.table}>
            <thead>
              <tr>
                <th scope="col" className={tableCls.th}>
                  Project
                </th>
                <th scope="col" className={`${tableCls.th} hidden sm:table-cell`}>
                  Roles
                </th>
                <th scope="col" className={`${tableCls.th} hidden lg:table-cell`}>
                  Project administration
                </th>
              </tr>
            </thead>
            <tbody>
              {access.projectMemberships.map((project) => (
                <ProjectRow key={project.projectId} project={project} />
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {access.orgMemberships.length > 0 && (
        <Card padded={false} labelledBy="orgs-title">
          <CardHeader
            id="orgs-title"
            title={<TitleWithCount title="Organizations" count={access.orgMemberships.length} />}
            description="Organizations you belong to."
          />
          <table className={tableCls.table}>
            <thead>
              <tr>
                <th scope="col" className={tableCls.th}>
                  Organization
                </th>
                <th scope="col" className={`${tableCls.th} hidden sm:table-cell`}>
                  Your roles
                </th>
              </tr>
            </thead>
            <tbody>
              {access.orgMemberships.map((org) => (
                <OrgRow key={org.orgId} org={org} />
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {access.iamRoles.length > 0 && (
        <Card padded={false} labelledBy="instance-title">
          <CardHeader
            id="instance-title"
            icon={<CrownIcon className="h-[18px] w-[18px]" />}
            title="Instance roles"
            description="Administrator roles for the whole Rightful ID instance."
          />
          <div className="flex flex-wrap gap-2 p-5 sm:p-6">
            {access.iamRoles.map((role) => (
              <StatusPill key={role.roleKey} tone="warn" icon={<CrownIcon className="h-3.5 w-3.5" />}>
                {humanizeRole(role.roleKey)}
              </StatusPill>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

function TitleWithCount({ title, count }: { title: string; count: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      {title}
      <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-fg-muted">{count}</span>
    </span>
  );
}

function RolePills({ roles, tone }: { roles: RoleAssignment[]; tone: "ok" | "neutral" | "info" }) {
  if (roles.length === 0) return <span className="text-xs text-fg-subtle">—</span>;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {roles.map((role) => (
        <li key={role.roleKey} title={brandText(role.roleKey)}>
          <StatusPill tone={tone}>{humanizeRole(role.displayName ?? role.roleKey)}</StatusPill>
        </li>
      ))}
    </ul>
  );
}

function OrgRow({ org }: { org: OrgMembership }) {
  const name = brandText(org.orgName);
  return (
    <tr className={tableCls.row}>
      <td className={`${tableCls.td} py-3`}>
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-muted text-accent-fg">
            <BuildingIcon className="h-[18px] w-[18px]" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium text-fg" title={name}>
              {name}
            </p>
            {org.orgDomain && <p className="truncate text-xs text-fg-muted">{org.orgDomain}</p>}
            <div className="mt-2 sm:hidden">
              <RolePills roles={org.roles} tone="ok" />
            </div>
          </div>
        </div>
      </td>
      <td className={`${tableCls.td} hidden py-3 sm:table-cell`}>
        <RolePills roles={org.roles} tone="ok" />
      </td>
    </tr>
  );
}

function ProjectRow({ project }: { project: ProjectMembership }) {
  const name = brandText(project.projectName);
  return (
    <tr className={tableCls.row}>
      <td className={`${tableCls.td} py-3`}>
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-fg-muted">
            <FolderIcon className="h-[18px] w-[18px]" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium text-fg" title={name}>
              {name}
            </p>
            {project.orgName && <p className="truncate text-xs text-fg-muted">{brandText(project.orgName)}</p>}
            {(project.roles.length > 0 || project.adminRoles.length > 0) && (
              <div className="mt-2 sm:hidden">
                <RolePills roles={[...project.roles, ...project.adminRoles]} tone="ok" />
              </div>
            )}
          </div>
        </div>
      </td>
      <td className={`${tableCls.td} hidden py-3 sm:table-cell`}>
        <RolePills roles={project.roles} tone="ok" />
        {project.adminRoles.length > 0 && (
          <div className="mt-1.5 lg:hidden">
            <RolePills roles={project.adminRoles} tone="neutral" />
          </div>
        )}
      </td>
      <td className={`${tableCls.td} hidden py-3 lg:table-cell`}>
        <RolePills roles={project.adminRoles} tone="neutral" />
      </td>
    </tr>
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
  const name = brandText(app.appName);
  const monogram = (name.trim()[0] ?? "?").toUpperCase();
  return (
    <a
      href={app.launchUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col rounded-xl border border-line bg-surface p-4 transition-colors hover:border-line-strong hover:bg-hover"
      title={`Open ${name}`}
      aria-label={`Open ${name} (opens in a new tab)`}
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-muted text-base font-semibold text-accent-fg">
          {monogram}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-fg">{name}</p>
          <p className="mt-0.5 truncate text-xs text-fg-muted" title={brandText(app.projectName)}>
            {brandText(app.projectName)}
          </p>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
        <span className="truncate font-mono text-xs text-fg-muted" title={app.launchUrl}>
          {host}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-accent-fg">
          Open
          <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </a>
  );
}

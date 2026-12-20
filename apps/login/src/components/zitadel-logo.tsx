type Props = {
  height?: number;
  width?: number;
};

/**
 * Rightful ID fork: the component keeps its upstream name (imports stay
 * stable) but shows the Rightful ID lockup. Both SVGs have a transparent
 * background: the ink version on light screens, the paper version on dark.
 */
export function ZitadelLogo({ height = 40, width = 147.5 }: Props) {
  return (
    <>
      <div className="hidden dark:flex">
        <img height={height} width={width} src="/rightful-logo-dark.svg" alt="Rightful ID" />
      </div>
      <div className="flex dark:hidden">
        <img height={height} width={width} src="/rightful-logo-light.svg" alt="Rightful ID" />
      </div>
    </>
  );
}

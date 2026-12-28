import { Badge, Button, Card, CardBody, Grid } from '@onesmall/ui';
import { Code } from '../site/Code';
import { SolarSystem } from '../site/SolarSystem';
import { MissionControl } from '../site/cockpit/MissionControl';

const features = [
  { title: 'WCAG 2.2 AAA', href: '#accessibility', body: 'Every text and background pair is verified at 7:1. 44px targets, visible focus, reduced motion, full keyboard support.' },
  { title: 'Light & dark', href: '#components/theme', body: 'Two hand-tuned themes driven by CSS variables. Follows the OS or the user, with no flash on load.' },
  { title: 'SCSS + variables', href: '#components/sass-api', body: 'Override any token with @use … with (). Or skip Sass and use the compiled CSS.' },
  { title: 'Classes & data attributes', href: '#components/javascript', body: 'Components render plain classes like .os-btn[data-variant]. Use them in any HTML, with or without React.' },
  { title: 'Utilities', href: '#utilities', body: 'Tailwind-style responsive atoms (md:os-grid-cols-3) with Bootstrap-friendly names.' },
  { title: 'Drag & drop', href: '#components/dropzone', body: 'Upload drop zones with validation and previews, and sortable lists that work by mouse, touch or keyboard.' },
];

export function Home() {
  return (
    <div className="docs-home">
      <section className="docs-hero" aria-labelledby="hero-title">
        <div className="docs-hero__copy">
          <Badge color="accent" dot pulse>
            v{__OS_VERSION__} · React · TypeScript · SCSS
          </Badge>
          <h1 id="hero-title" className="docs-hero__title">
            <span className="os-gradient-text">OneSmallUI</span>
            <span className="docs-hero__sub">Interfaces for the next generation.</span>
          </h1>
          <p className="docs-hero__lead">
            A component library that looks like it shipped on a starship, and passes WCAG AAA while doing it. Light and
            dark themes, SCSS tokens, utility classes, smooth motion, and drag and drop built in.
          </p>
          <div className="os-flex os-flex-wrap os-gap-3">
            <Button size="lg" href="#getting-started">
              Get started
            </Button>
            <Button size="lg" variant="outline" color="accent" href="#components/button">
              Browse components
            </Button>
          </div>
        </div>
        <SolarSystem />
      </section>

      <Code language="bash" title="Install" code="npm install @onesmall/ui" />

      <section aria-labelledby="features-title" className="os-mt-12">
        <h2 id="features-title" className="docs-h2">
          Built in
        </h2>
        <Grid columns={{ base: 1, sm: 2, lg: 3 }} gap={4}>
          {features.map((f) => (
            <Card key={f.title} variant="glass" as="article" interactive>
              <CardBody>
                {/* The card looks clickable, so its heading link covers it (os-stretched-link). */}
                <h3 className="os-text-lg">
                  <a href={f.href} className="os-stretched-link">
                    {f.title}
                  </a>
                </h3>
                <p className="os-text-muted">{f.body}</p>
              </CardBody>
            </Card>
          ))}
        </Grid>
      </section>

      <section aria-labelledby="demo-title" className="os-mt-12">
        <h2 id="demo-title" className="docs-h2">
          Mission control
        </h2>
        <p className="os-text-muted">A few components working together. Use the panels to fly the ship.</p>
        <MissionControl />
      </section>
    </div>
  );
}

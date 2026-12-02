// Complete static-build regression with a synthetic in-process CMS fetch fixture.
// It does not query or mutate a real CMS and does not submit any contact form.
import { cp, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { auditSeo, parseHead } from './lib/seo-audit.mjs';
const temporary = await mkdtemp(path.join(tmpdir(), 'cms-static-fixture-'));
const secret = 'synthetic-static-build-key-never-public-49271';
const hook = path.join(temporary, 'fixture.mjs');
try {
  await writeFile(
    hook,
    `
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aWQAAAABJRU5ErkJggg==','base64');
const rich = { root: { type:'root', children:[{type:'paragraph',children:[{type:'text',text:'Synthetic published body <script>not executable</script>'}]}] } };
const records = {
  posts:[{id:1,_status:'published',title:'Synthetic CMS Article',slug:'synthetic-cms-article',publishedAt:'2026-10-30T12:00:00Z',updatedAt:'2026-10-31T12:00:00Z',author:2,category:'Engineering',tags:[{tag:'Testing'}],heroImage:7,contentRichText:rich,seo:{title:'Synthetic SEO title',openGraph:{title:'Synthetic OG title',description:'Synthetic OG description',image:7,imageAlt:'Synthetic OG alt',type:'article'},twitter:{title:'Synthetic Twitter title',description:'Synthetic Twitter description',image:7,card:'summary_large_image'}}}],
  authors:[{id:2,_status:'published',name:'Synthetic Author',slug:'synthetic-author',bioRichText:rich,avatar:7,contactEnabled:true,privateRecipient:'PRIVATE_RECIPIENT_MUST_NOT_RENDER'}],
  pages:[{id:3,_status:'published',pageKind:'legal',title:'Synthetic Legal',slug:'impressum',contentMarkdown:'## Synthetic legal text\\n\\n<address>Example address<br>Example city</address>',seo:{description:'Synthetic legal description'}},{id:21,_status:'published',pageKind:'home',slug:'startseite',title:'Synthetic Home',sections:[{kind:'training-teaser',training:31}],hero:{eyebrow:'Synthetic Eyebrow',headline:'Synthetic headline one\\nSynthetic headline two',lead:'Synthetic hero lead',primaryCta:{label:'Synthetic CTA',href:'/kontakt'},editorialNotes:'PRIVATE_NOTE_MUST_NOT_RENDER'}}],
  trainings:[{id:31,_status:'published',title:'Synthetic Training',slug:'synthetic-training',summary:'Synthetic training summary',trainers:[2],duration:'1 Tag',format:'Online',deliveryLanguages:['de','en'],requestUrl:'/kontakt',descriptionRichText:rich}],
  services:[{id:11,_status:'published',sortOrder:1,slug:'cloud-devops',descriptionRichText:{root:{type:'root',children:[{type:'heading',tag:'h2',children:[{type:'text',text:'Synthetic Detail Heading'}]},{type:'paragraph',children:[{type:'text',text:'Synthetic detail text',format:1}]}]}},highlights:[{title:'Synthetic Highlight',description:'Synthetic highlight text'}],title:'Synthetic Service',summary:'Synthetic service summary',href:'/leistungen/ki-mcp',linkText:'Synthetic more',accent:'navy',editorialNotes:'PRIVATE_NOTE_MUST_NOT_RENDER'}],
  faqs:[{id:12,_status:'published',sortOrder:1,placement:'home',question:'Synthetic FAQ question?',answer:'Synthetic FAQ rich fallback',answerRichText:{root:{type:'root',children:[{type:'paragraph',children:[{type:'text',text:'Synthetic rich answer',format:1},{type:'link',fields:{url:'https://example.invalid/rich'},children:[{type:'text',text:'rich link'}]}]},{type:'html',html:'<script>synthetic()</script>'}]}},accent:'aqua'},{id:22,_status:'published',sortOrder:2,placement:'home',question:'Synthetic FAQ plain question?',answer:'Synthetic FAQ answer <b>plain</b>',accent:'fuchsia'}],
  team:[{id:13,_status:'published',sortOrder:1,slug:'andre',name:'Synthetic Teammate',position:'Synthetic role',bio:'Synthetic plain bio',bioRichText:{root:{type:'root',children:[{type:'paragraph',children:[{type:'text',text:'Synthetic rich bio',format:1}]},{type:'html',html:'<script>bio()</script>'}]}}}],
  'mcp-projects':[{id:14,_status:'published',sortOrder:1,kind:'mcp-server',name:'Synthetic MCP',summary:'Synthetic MCP summary',repositoryUrl:'https://github.com/example-synthetic/mcp',npmPackages:[{name:'@example/synthetic'}],descriptionRichText:{root:{type:'root',children:[{type:'paragraph',children:[{type:'text',text:'Synthetic rich description',format:1}]}]}},license:'MIT'}],
  navigation:[{id:15,_status:'published',key:'header',links:[{label:'Synthetic Nav',href:'/blog'}],actions:[{label:'Synthetic Action',href:'/kontakt',variant:'primary'}]},{id:16,_status:'published',key:'footer',secondaryLinks:[{label:'Synthetic Legal Link',href:'/impressum'}],socialLinks:[{label:'Synthetic Social',href:'https://example.invalid/synthetic',icon:'tabler:brand-github'}],footNote:'Synthetic Foot <b>note</b>'}],
  media:[{id:7,websitePublished:true,filename:'synthetic.png',url:'/api/media/file/synthetic.png',mimeType:'image/png',alt:'Synthetic public image',width:1,height:1}]
};
records.pages.push({id:32,_status:'published',pageKind:'standard',title:'Synthetic Content Page',slug:'training-content',sections:[{kind:'text',body:'Before training teaser'},{kind:'training-teaser',training:31},{kind:'text',body:'After training teaser'}]});
if (process.env.TEST_MISSING_TEAM_TEXTS === 'true') records.team = [{id:13,_status:'published',slug:'andre',name:'Synthetic Teammate',position:'⟦PLATZHALTER⟧'}];
globalThis.fetch = async (input,init) => {
 const url=new URL(String(input));
 if(url.origin!=='https://cms-fixture.invalid'||init?.headers?.Authorization!=='users API-Key ${secret}'||init?.redirect!=='error')throw Error('Fixture request escaped its boundary');
 if(url.pathname==='/api/media/file/synthetic.png')return new Response(png,{headers:{'content-type':'image/png'}});
 const slug=url.pathname.split('/').pop();
 if(!Object.hasOwn(records,slug)||url.searchParams.get('draft')!=='false')throw Error('Unexpected fixture collection');
 // Like Payload: url is derived from filename, so it is null unless filename is selected.
 let docs=slug==='media'&&url.searchParams.get('select[filename]')!=='true'?records[slug].map((d)=>({...d,url:null})):records[slug];
 if(url.searchParams.get('locale')==='en') {
   if(url.searchParams.get('fallback-locale')!=='none')throw Error('Locale fallback must be disabled');
   docs=docs.map((d)=>({...d,pathSlug:d.slug,title:d.title?'English '+d.title:undefined}));
   if(slug==='trainings')docs=docs.map((d)=>({...d,pathSlug:'english-training',title:'English training',summary:'English training summary',descriptionRichText:undefined,description:'English training body'}));
   if(slug==='authors')docs=docs.map((d)=>({...d,pathSlug:'english-author'}));
   if(slug==='navigation')docs=docs.map((d)=>({...d,links:[{label:'Trainings',href:'/en/trainings'}],secondaryLinks:[],socialLinks:[],actions:[]}));
 }
 return Response.json({docs,totalPages:1,page:1});
};
`
  );
  const cmsEnv = {
    ...process.env,
    PAYLOAD_URL: 'https://cms-fixture.invalid',
    PAYLOAD_BUILD_API_KEY: secret,
    PAYLOAD_SITE_CONTENT: 'true',
    PAYLOAD_TRAININGS: 'true',
    PAYLOAD_I18N: 'true',
    // Make preview-only notes visible so their presence/absence can be asserted.
    PUBLIC_SHOW_NOTES: 'true',
    NODE_OPTIONS: `${process.env.NODE_OPTIONS || ''} --import=${pathToFileURL(hook).href}`,
    ASTRO_TELEMETRY_DISABLED: '1',
  };
  const buildOptions = { cwd: process.cwd(), encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 };
  const result = spawnSync(process.execPath, ['node_modules/astro/astro.js', 'build'], {
    ...buildOptions,
    env: cmsEnv,
  });
  if (result.status !== 0) {
    console.error(result.stdout);
    console.error(result.stderr);
    throw new Error('Synthetic CMS static build failed');
  }
  const article = await readFile('dist/blog/synthetic-cms-article/index.html', 'utf8');
  const author = await readFile('dist/blog/autoren/synthetic-author/index.html', 'utf8');
  const legal = await readFile('dist/impressum/index.html', 'utf8');
  const training = await readFile('dist/trainings/synthetic-training/index.html', 'utf8');
  const trainingList = await readFile('dist/trainings/index.html', 'utf8');
  const trainingPage = await readFile('dist/inhalte/training-content/index.html', 'utf8');
  assert.match(training, /Synthetic Author/);
  assert.match(training, /Deutsch, Englisch/);
  assert.match(training, /_cms-media\//);
  assert.match(trainingList, /Synthetic Training/);
  assert.ok(trainingPage.indexOf('Before training teaser') < trainingPage.indexOf('Synthetic Training'));
  assert.ok(trainingPage.indexOf('Synthetic Training') < trainingPage.indexOf('After training teaser'));
  const english = await readFile('dist/en/trainings/english-training/index.html', 'utf8');
  assert.match(english, /lang="en"/);
  assert.match(english, /English training/);
  assert.match(english, /German, English/);
  assert.match(english, /\/en\/blog\/authors\/english-author/);
  assert.ok(
    english.match(/<link[^>]*hreflang="de"[^>]*>/)?.[0].includes('https://kieks.me/trainings/synthetic-training')
  );
  assert.ok(
    training.match(/<link[^>]*hreflang="en"[^>]*>/)?.[0].includes('https://kieks.me/en/trainings/english-training')
  );
  assert.ok(!english.includes('Synthetic Training'), 'German training title leaked into English');
  assert.ok(english.match(/<meta[^>]*property="og:locale"[^>]*>/)?.[0].includes('en_GB'));
  assert.match(article, /Synthetic CMS Article/);
  assert.match(article, /Synthetic OG title/);
  assert.match(article, /Synthetic Twitter title/);
  assert.match(article, /Synthetic OG alt/);
  assert.match(article, /BlogPosting/);
  assert.match(article, /&lt;script&gt;not executable&lt;\/script&gt;/);
  assert.match(author, /Synthetic Author/);
  assert.match(author, /Synthetic CMS Article/);
  assert.match(author, /\/api\/author-contact\/synthetic-author/);
  assert.match(author, /"@type":"Person"/);
  assert.match(legal, /Synthetic legal text/);
  assert.match(legal, /Example address/);
  // Editable site sections come from the (synthetic) CMS and replace the static fallback per section.
  const home = await readFile('dist/index.html', 'utf8');
  assert.match(home, /Synthetic Service/);
  assert.match(home, /Synthetic FAQ question\?/);
  assert.match(home, /Synthetic FAQ answer &lt;b&gt;plain&lt;\/b&gt;/, 'CMS text is escaped, never HTML');
  assert.match(home, /Synthetic Teammate/);
  assert.match(home, /Synthetic Nav/);
  assert.match(home, /Synthetic Legal Link/);
  assert.match(await readFile('dist/projekte/mcp-server/index.html', 'utf8'), /Synthetic rich description/);
  assert.ok(!home.includes('PRIVATE_NOTE_MUST_NOT_RENDER'), 'non-allowlisted CMS field leaked');
  // SEO of the whole CMS-driven output, including Article / Person / BreadcrumbList.
  await auditSeo('dist', {
    expectTypes: {
      '^blog/synthetic-cms-article/': ['BlogPosting', 'BreadcrumbList'],
      '^blog/autoren/synthetic-author/': ['Person', 'BreadcrumbList'],
      '^(impressum|datenschutz)/': ['BreadcrumbList'],
    },
  });
  const articleSeo = parseHead(article);
  assert.equal(articleSeo.canonicals[0], 'https://kieks.me/blog/synthetic-cms-article');
  assert.equal(articleSeo.og('og:type')[0], 'article');
  assert.equal(articleSeo.twitter('twitter:title')[0], 'Synthetic Twitter title');
  assert.equal(articleSeo.twitter('twitter:card')[0], 'summary_large_image');
  const blogIndex = await readFile('dist/blog/index.html', 'utf8');
  assert.match(blogIndex, /Synthetic CMS Article/);
  assert.match(blogIndex, /\/blog\/synthetic-cms-article/);
  const personNode = parseHead(author).nodes.find((n) => n['@type'] === 'Person');
  assert.equal(personNode.name, 'Synthetic Author');
  assert.ok(!JSON.stringify(personNode).includes('PRIVATE_RECIPIENT'));
  const articleNode = articleSeo.nodes.find((n) => n['@type'] === 'BlogPosting');
  assert.equal(articleNode.author.name, 'Synthetic Author');
  assert.equal(articleNode.datePublished, '2026-10-30T12:00:00.000Z');
  // Author contact form: native POST, honeypot, bounded fields, no private recipient.
  assert.match(author, /name="website"/);
  assert.match(author, /maxlength=/);
  assert.match(author, /method="post"/i);
  assert.ok(!/action="[^"]*\?/.test(author), 'author form must not put data into a query string');
  const homeHtml = await readFile('dist/index.html', 'utf8');
  for (const expected of [
    'Synthetic Eyebrow',
    'Synthetic headline one',
    'Synthetic headline two',
    'Synthetic hero lead',
    'Synthetic CTA',
  ])
    assert.ok(homeHtml.includes(expected), `Home hero must render ${expected}`);
  for (const expected of [
    'Synthetic Action',
    'aria-label="Synthetic Social"',
    'https://example.invalid/synthetic',
    'Synthetic Foot &lt;b&gt;note&lt;/b&gt;',
  ])
    assert.ok(homeHtml.includes(expected), `Navigation extras must render ${expected}`);
  assert.ok(!homeHtml.includes('Synthetic Foot <b>'), 'CMS foot note must be escaped');
  assert.ok(homeHtml.includes('<strong>Synthetic rich answer</strong>'), 'FAQ rich text must render');
  assert.ok(
    homeHtml.includes('href=https://example.invalid/rich') || homeHtml.includes('href="https://example.invalid/rich"'),
    'Rich link must render'
  );
  assert.ok(!homeHtml.includes('synthetic()'), 'Embedded script must be dropped');
  const mcpHtml = await readFile('dist/projekte/mcp-server/index.html', 'utf8');
  assert.ok(mcpHtml.includes('<strong>Synthetic rich description</strong>'), 'MCP rich description must render');
  assert.ok(homeHtml.includes('<strong>Synthetic rich bio</strong>'), 'Team rich biography must render');
  assert.ok(!homeHtml.includes('bio()'), 'Embedded script must be dropped');
  assert.ok(!homeHtml.includes('Rollen und Kurztexte fehlen'), 'Team hint must disappear once CMS texts exist');
  const cloud = await readFile('dist/leistungen/cloud-devops/index.html', 'utf8');
  assert.ok(
    cloud.includes('<h2>Synthetic Detail Heading</h2>') && cloud.includes('<strong>Synthetic detail text</strong>'),
    'Service detail text must render'
  );
  assert.ok(
    cloud.includes('Synthetic Highlight') && cloud.includes('Synthetic highlight text'),
    'Service highlights must render'
  );
  const files = await readdir('dist/_cms-media');
  assert.equal(files.length, 1);
  assert.match(files[0], /^[a-f0-9]{64}\.png$/);
  async function audit(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const filename = path.join(directory, entry.name);
      if (entry.isDirectory()) await audit(filename);
      else if (/\.(html|js|json|xml|txt)$/.test(entry.name)) {
        const body = await readFile(filename, 'utf8');
        assert.ok(!body.includes(secret), 'Build credential leaked into static output');
        assert.ok(!body.includes('PRIVATE_RECIPIENT_MUST_NOT_RENDER'), 'Private author field leaked');
        assert.ok(!body.includes('cms-fixture.invalid'), 'CMS origin leaked into public output');
        assert.ok(!body.includes('/api/media/file/'), 'Private CMS media path leaked');
      }
    }
  }
  await audit('dist');
  if (process.env.I18N_TEST_ARTIFACT_DIR) await cp('dist', process.env.I18N_TEST_ARTIFACT_DIR, { recursive: true });
  const missingTeam = spawnSync(process.execPath, ['node_modules/astro/astro.js', 'build'], {
    ...buildOptions,
    env: { ...cmsEnv, TEST_MISSING_TEAM_TEXTS: 'true' },
  });
  if (missingTeam.status !== 0) {
    console.error(missingTeam.stdout);
    console.error(missingTeam.stderr);
    throw new Error('Missing team texts static build failed');
  }
  assert.match(await readFile('dist/index.html', 'utf8'), /Rollen und Kurztexte fehlen/);
  const fallbackEnv = { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', PUBLIC_SHOW_NOTES: 'true' };
  delete fallbackEnv.PAYLOAD_URL;
  delete fallbackEnv.PAYLOAD_BUILD_API_KEY;
  const fallback = spawnSync(process.execPath, ['node_modules/astro/astro.js', 'build'], {
    cwd: process.cwd(),
    encoding: 'utf8',
    maxBuffer: 8 * 1024 * 1024,
    env: fallbackEnv,
  });
  if (fallback.status !== 0) {
    console.error(fallback.stdout);
    console.error(fallback.stderr);
    throw new Error('No-CMS fallback static build failed');
  }
  assert.match(await readFile('dist/blog/index.html', 'utf8'), /Hier erscheinen bald unsere ersten Beiträge/);
  assert.match(await readFile('dist/impressum/index.html', 'utf8'), /Hardenbergstraße 48/);
  {
    const home = await readFile('dist/index.html', 'utf8');
    // Fallback founders ship with real roles/bios — the open-decision placeholder stays hidden.
    assert.ok(
      !home.includes('Rollen und Kurztexte fehlen'),
      'Filled fallback team texts must hide the placeholder hint'
    );
    assert.ok(home.includes('CTO &amp; Chief AI Consultant') || home.includes('CTO & Chief AI Consultant'));
    assert.ok(home.includes('KI-Assistent'), 'KI-Team cards must render with a visible KI-Assistent label');
    assert.ok(
      home.includes('Diese Assistenten sind KI-Systeme, keine Menschen'),
      'KI-Team transparency notice must render above the assistants'
    );
  }
  assert.ok(!(await readFile('dist/impressum/index.html', 'utf8')).includes('Synthetic Legal'));
  for (const slug of ['impressum', 'datenschutz']) {
    const html = await readFile(`dist/${slug}/index.html`, 'utf8');
    assert.equal((html.match(/<html\b/g) || []).length, 1, 'Legal fallback nested a second page layout');
    assert.equal((html.match(/<h1\b/g) || []).length, 1, 'Legal fallback duplicated the page heading');
  }
  // Synthetic test data must not survive into a build without CMS access.
  async function scan(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const filename = path.join(directory, entry.name);
      if (entry.isDirectory()) await scan(filename);
      else if (/\.(html|js|json|xml|txt)$/.test(entry.name)) {
        const body = await readFile(filename, 'utf8');
        assert.ok(
          !/Synthetic (?:CMS|Author|Service|Teammate|MCP|Nav|FAQ|Legal|Highlight|highlight|headline|hero|Eyebrow|CTA|Action|Social|Foot|rich|Detail|detail)|PRIVATE_/.test(
            body
          ),
          `${filename}: test data published`
        );
      }
    }
  }
  await scan('dist');
  await auditSeo('dist');
  for (const directory of ['public/_cms-media', 'dist/_cms-media']) {
    const remaining = await readdir(directory).catch((error) => {
      if (error.code === 'ENOENT') return [];
      throw error;
    });
    assert.equal(remaining.length, 0, 'Previously exported CMS images survived a build without publication access');
  }
  console.log(
    'Synthetic CMS static build passed: article, author, legal, site sections, SEO audit (Article/Person/Breadcrumb), static media, no leaked test data and credential isolation'
  );
} finally {
  await rm(temporary, { recursive: true, force: true });
}

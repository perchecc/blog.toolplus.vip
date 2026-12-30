import { getCollection, render } from 'astro:content'

// A post belongs to the first matching collection. Keep cover indices stable across updates.
const series = [
  {
    title: '网络排障手记',
    en: 'Network Notes',
    cover: 0,
    match: /网络|防火墙|安全组|\b(ssh|tun|flclash|ngrok)\b/i
  },
  {
    title: '移动端调试',
    en: 'Mobile Debugging',
    cover: 1,
    match: /安卓|手机|移动端|android|\badb\b|\bios\b/i
  },
  { title: '容器与部署', en: 'Docker in Practice', cover: 2, match: /docker|容器|kubernetes|k8s/i },
  {
    title: '开发环境搭建',
    en: 'Dev Environment',
    cover: 3,
    match: /python|conda|miniforge|开发环境|包管理/i
  },
  {
    title: '前端上线指南',
    en: 'Web Deployment',
    cover: 4,
    match: /前端|vue|react|netlify|frontend|astro/i
  },
  { title: '其他文章', en: 'More Essays', cover: 0, match: /.*/ }
]

export async function shelfData() {
  const posts = await getCollection('blog', ({ data }) => !data.draft)
  const articles = await Promise.all(
    posts.map(async (post) => {
      const { title, tags, publishDate, updatedDate } = post.data
      const { remarkPluginFrontmatter } = await render(post)
      const minutes = parseInt(remarkPluginFrontmatter.minutesRead, 10) || 1
      const text = [title, ...tags].join(' ')
      const index = series.findIndex((s) => s.match.test(text))
      return {
        title,
        tags,
        minutes,
        index,
        url: '/blog/' + post.id,
        published: publishDate.getTime(),
        updated: (updatedDate ?? publishDate).getTime(),
        date: publishDate.toISOString().slice(0, 10).replaceAll('-', '.')
      }
    })
  )
  articles.sort((a, b) => b.updated - a.updated || a.url.localeCompare(b.url))
  const books = series.map(({ title, en, cover }, index) => {
    const entries = articles.filter((a) => a.index === index)
    return {
      index,
      title,
      en,
      cover,
      entries,
      minutes: entries.reduce((sum, a) => sum + a.minutes, 0),
      updated: entries[0]?.updated,
      published: Math.min(...entries.map((a) => a.published))
    }
  })
  const latest = [...articles].sort((a, b) => b.published - a.published)[0]
  return { books, articles, latest }
}
export type Book = Awaited<ReturnType<typeof shelfData>>['books'][number]

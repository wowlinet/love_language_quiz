import { getAllArticles, getArticleBySlug } from '@/lib/articles'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import { Metadata } from 'next'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const articles = getAllArticles()
  return articles.map((article) => ({
    slug: article.slug,
  }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const article = getArticleBySlug(slug)

  if (!article) {
    return {
      title: 'Article Not Found',
    }
  }

  return {
    title: `${article.title} - Love Language Quiz`,
    description: article.description,
    openGraph: {
      title: article.title,
      description: article.description,
      type: 'article',
      publishedTime: article.date,
      authors: [article.author],
    },
  }
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params
  const article = getArticleBySlug(slug)

  if (!article) {
    notFound()
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <Link
        href="/articles"
        className="inline-flex items-center gap-1 text-rose-600 hover:text-rose-700 font-medium mb-8 transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Learning Center
      </Link>

      <article className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        <header className="bg-gradient-to-br from-rose-50 via-white to-pink-50 px-8 pt-10 pb-8 border-b border-rose-100">
          <h1 className="text-4xl font-bold mb-4 text-gray-900 leading-tight">
            {article.title}
          </h1>
          <div className="flex flex-wrap gap-x-6 gap-y-2 items-center text-sm text-gray-600">
            <span className="inline-flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-rose-100 text-rose-500 flex items-center justify-center font-semibold text-xs">
                {article.author.charAt(0)}
              </span>
              By {article.author}
            </span>
            <time dateTime={article.date}>
              {new Date(article.date).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </time>
          </div>
        </header>

        <div className="p-8">
          <div className="prose prose-lg max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-strong:text-gray-900 prose-ul:text-gray-700 prose-ol:text-gray-700">
            <ReactMarkdown
              components={{
                h1: ({ children }) => (
                  <h1 className="text-3xl font-bold mt-8 mb-4 text-gray-900">
                    {children}
                  </h1>
                ),
                h2: ({ children }) => (
                  <h2 className="text-2xl font-bold mt-8 mb-3 text-gray-900 pb-2 border-b border-gray-100">
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 className="text-xl font-semibold mt-4 mb-2 text-gray-900">
                    {children}
                  </h3>
                ),
                p: ({ children }) => (
                  <p className="mb-4 text-gray-700 leading-relaxed">{children}</p>
                ),
                ul: ({ children }) => (
                  <ul className="list-disc pl-6 mb-4 space-y-2 text-gray-700 marker:text-rose-400">
                    {children}
                  </ul>
                ),
                ol: ({ children }) => (
                  <ol className="list-decimal pl-6 mb-4 space-y-2 text-gray-700 marker:text-rose-400">
                    {children}
                  </ol>
                ),
                li: ({ children }) => <li className="text-gray-700">{children}</li>,
                strong: ({ children }) => (
                  <strong className="font-semibold text-gray-900">{children}</strong>
                ),
                blockquote: ({ children }) => (
                  <blockquote className="border-l-4 border-rose-500 bg-rose-50 rounded-r-lg px-4 py-3 my-6 text-gray-600 italic">
                    {children}
                  </blockquote>
                ),
                code: ({ children }) => (
                  <code className="bg-rose-50 px-2 py-1 rounded text-sm font-mono text-rose-600">
                    {children}
                  </code>
                ),
              }}
            >
              {article.content}
            </ReactMarkdown>
          </div>
        </div>
      </article>

      <div className="mt-10 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-600 px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
        <div className="text-center sm:text-left">
          <h2 className="text-xl font-bold text-white mb-1">
            Discover Your Love Language
          </h2>
          <p className="text-rose-100 text-sm">
            Take the free quiz to find out how you give and receive love.
          </p>
        </div>
        <Link
          href="/test"
          className="inline-flex-shrink-0 bg-white text-rose-600 px-8 py-3 rounded-full font-semibold hover:bg-rose-50 transition-colors whitespace-nowrap"
        >
          Take the Quiz
        </Link>
      </div>
    </div>
  )
}

import type { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: 'https://sanazazarnia.com',
      lastModified: new Date(),
    },
    {
      url: 'https://sanazazarnia.com/about',
      lastModified: new Date(),
    },
    {
      url: 'https://sanazazarnia.com/projects',
      lastModified: new Date(),
    },
    {
      url: 'https://sanazazarnia.com/contact',
      lastModified: new Date(),
    },
   
  ]
}
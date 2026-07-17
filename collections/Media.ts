import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  upload: {
    staticDir: 'media',
    mimeTypes: ['image/*'],
    imageSizes: [
      {
        name: 'preview',
        width: 400,
        height: undefined,
        position: 'centre',
      },
      {
        name: 'hires',
        width: 2400,
        height: undefined,
        position: 'centre',
      },
    ],
    adminThumbnail: 'preview',
    focalPoint: true,
    crop: true,
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
  ],
}

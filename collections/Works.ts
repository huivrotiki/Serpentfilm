import type { CollectionConfig } from 'payload'

export const Works: CollectionConfig = {
  slug: 'works',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'series', 'visible', 'sortOrder'],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      defaultValue: 'Untitled',
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      required: true,
    },
    {
      name: 'series',
      type: 'select',
      options: [
        { label: 'None', value: '' },
        { label: 'Portraits', value: 'portraits' },
        { label: 'Abstract', value: 'abstract' },
        { label: 'Landscapes', value: 'landscapes' },
        { label: 'Mixed Media', value: 'mixed-media' },
      ],
      defaultValue: '',
    },
    {
      name: 'year',
      type: 'text',
    },
    {
      name: 'medium',
      type: 'text',
    },
    {
      name: 'dimensions',
      type: 'text',
    },
    {
      name: 'bentoClass',
      type: 'text',
      defaultValue: 'bento-standard',
      admin: {
        description: 'CSS class for gallery layout variant',
      },
    },
    {
      name: 'visible',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'sortOrder',
      type: 'number',
      defaultValue: 0,
      admin: {
        description: 'Lower numbers appear first',
      },
    },
  ],
}

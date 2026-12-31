import starlight from '@astrojs/starlight'
import { defineConfig } from 'astro/config'
import starlightThemeBlack from 'starlight-theme-black'

export default defineConfig({
  integrations: [
    starlight({
      customCss: ['./src/styles/custom.css'],
      logo: {
        dark: './src/assets/servers-at-home_black.png',
        light: './src/assets/servers-at-home_black.png',
        alt: 'Home Lab',
      },
      editLink: {
        baseUrl: 'https://github.com/dvtmrn/Sito00/edit/main/docs/',
      },
      plugins: [
        starlightThemeBlack({
          navLinks: [
            {
              label: 'Applicazioni',
              link: '/applicazioni/',
            },
            {
              label: 'Locale',
              link: '/locale/',
            },
            'utility',
          ],
        }),
      ],
      sidebar: [
        {
          label: 'Tunnel Cloudflare',
          items: [
            {
              label: 'FileBrowser Quantum',
              link: 'https://fbq.dvtmrn.com',
              attrs: { target: '_blank', rel: 'noopener' },
            },
            {
              label: 'SFTPGo',
              link: 'https://sftpgo.dvtmrn.com',
              attrs: { target: '_blank', rel: 'noopener' },
            },
            {
              label: 'TrueNAS Scale',
              link: 'https://true.dvtmrn.com',
              attrs: { target: '_blank', rel: 'noopener' },
            },
            {
              label: 'FileBrowser rpi3b',
              link: 'https://fb.dvtmrn.com',
              attrs: { target: '_blank', rel: 'noopener' },
            },            
          ],
        },
        {
          label: 'Nginx Proxy Manager',
          items: [
            {
              label: 'FileBrowser Quantum',
              link: 'https://fbq.mdv0.duckdns.org',
              attrs: { target: '_blank', rel: 'noopener' },
            },
            {
              label: 'SFTPGo',
              link: 'https://sftpgo.mdv0.duckdns.org',
              attrs: { target: '_blank', rel: 'noopener' },
            },
            {
              label: 'TrueNAS Scale',
              link: 'https://true.mdv0.duckdns.org',
              attrs: { target: '_blank', rel: 'noopener' },
            },
          ],
        },
        {
          label: 'Workers',
          items: [
            {
              label: 'FileBrowser Quantum',
              link: 'https://fbq.mdv0.workers.dev',
              attrs: { target: '_blank', rel: 'noopener' },
            },
            {
              label: 'SFTPGo',
              link: 'https://sftpgo.mdv0.workers.dev',
              attrs: { target: '_blank', rel: 'noopener' },
            },
            {
              label: 'TrueNAS Scale',
              link: 'https://true.mdv0.workers.dev',
              attrs: { target: '_blank', rel: 'noopener' },
            },
            {
              label: 'FileBrowser rpi3b',
              link: 'https://fb.mdv0.workers.dev',
              attrs: { target: '_blank', rel: 'noopener' },
            },            
          ],
        },
        {
          label: 'Terminale SSH',
          items: [
            {
              label: 'TrueNAS',
              link: 'https://ssht.dvtmrn.com',
              attrs: { target: '_blank', rel: 'noopener' },
            },
            {
              label: 'Raspberry',
              link: 'https://sshr.dvtmrn.com',
              attrs: { target: '_blank', rel: 'noopener' },
            },
          ],
        },
      ],
      title: 'DVTMRN',
      locales: {
        root: { label: 'Italiano', lang: 'it' },
      },
    }),
  ],
})

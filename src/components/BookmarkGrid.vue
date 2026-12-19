<template>
  <nav class="bookmark-grid" aria-label="书签">
    <div class="box" v-for="bm in bookmarks" :key="bm.name"
         :style="{ '--glow-color': bm.glowColor ?? defaultGlowColor }">
      <a
        :href="bm.href"
        target="_blank"
        rel="noopener noreferrer"
        :aria-label="`${bm.name}（新窗口打开）`"
      ></a>
      <div class="icon-sweep-light">
        <img
          v-if="bm.icon"
          class="icon"
          :class="{ 'invert-dark': bm.invertDark }"
          :src="bm.icon"
          :alt="bm.name"
          :id="bm.id"
          width="42"
          height="42"
          loading="lazy"
          decoding="async"
          fetchpriority="low"
        >
        <span
          v-else
          class="icon bookmark-sprite"
          :style="getSpriteStyle(bm.spriteIndex)"
          aria-hidden="true"
        ></span>
      </div>
      <p class="url" :title="bm.title ?? bm.name">{{ bm.name }}</p>
    </div>
  </nav>
</template>

<script lang="ts" setup>
interface Bookmark {
  id?: string
  title?: string
  name: string
  href: string
  icon?: string
  spriteIndex?: number
  glowColor?: string
  invertDark?: boolean
}

const defaultGlowColor = '#4c8dff'
const bookmarkSpriteUrl = `${import.meta.env.BASE_URL}images/bookmarks.png`

function getSpriteStyle(index = 0) {
  const column = index % 5
  const row = Math.floor(index / 5)

  return {
    backgroundImage: `url("${bookmarkSpriteUrl}")`,
    backgroundPosition: `-${column * 42}px -${row * 42}px`
  }
}

const bookmarks: Bookmark[] = [
  {
    name: 'Google',
    href: 'https://www.google.com/',
    icon: './images/Google.svg',
    glowColor: '#4484f3'
  },
  {
    id: 'ChatGPT',
    name: 'ChatGPT',
    href: 'https://chatgpt.com/',
    icon: './images/ChatGPT.svg',
    glowColor: '#bcbcbc',
    invertDark: true
  },
  {
    name: 'DeepSeek',
    href: 'https://chat.deepseek.com/',
    icon: './images/deepseek.svg',
    glowColor: '#4d6bfe'
  },
  {
    name: 'Gemini',
    href: 'https://gemini.google.com/',
    icon: './images/gemini.svg',
    glowColor: '#4e8cff'
  },
  {
    name: '哔哩哔哩',
    href: 'https://www.bilibili.com/',
    spriteIndex: 0,
    glowColor: '#f25d8e'
  },
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/',
    spriteIndex: 9,
    glowColor: '#ff0000'
  },
  {
    name: 'X',
    href: 'https://x.com/',
    icon: './images/x.svg',
    glowColor: '#9ca3af'
  },
  {
    name: '抖音',
    href: 'https://www.douyin.com/',
    icon: './images/douyin.png',
    glowColor: '#fe2c55'
  },
  {
    name: '小红书',
    href: 'https://www.xiaohongshu.com/',
    icon: './images/xiaohongshu.png',
    glowColor: '#ff2442'
  },
  {
    name: '知乎',
    href: 'https://www.zhihu.com/',
    spriteIndex: 17,
    glowColor: '#056de8'
  },
  {
    name: 'Translate',
    href: 'https://translate.google.com/',
    spriteIndex: 2,
    glowColor: '#4c8cf4'
  },
  {
    name: 'Google Mail',
    href: 'https://mail.google.com/',
    spriteIndex: 8,
    glowColor: '#ff5f52'
  },
  {
    id: 'Github',
    name: 'Github',
    href: 'https://github.com/',
    icon: './images/github.svg',
    glowColor: '#6e40c9',
    invertDark: true
  },
  {
    name: 'Vercel',
    href: 'https://vercel.com/',
    icon: './images/vercel.svg',
    glowColor: '#a3a3a3',
    invertDark: true
  },
  {
    name: 'Cloudflare',
    href: 'https://dash.cloudflare.com/',
    icon: './images/cloudflare.svg',
    glowColor: '#f38020'
  },
  {
    title: 'Tencent Cloud',
    name: 'Tencent Cloud',
    href: 'https://cloud.tencent.com/',
    spriteIndex: 7,
    glowColor: '#0098ff'
  },
  {
    name: 'MDN',
    href: 'https://developer.mozilla.org/',
    icon: './images/mdn.svg',
    glowColor: '#83d0f2',
    invertDark: true
  },
  {
    name: 'Vue',
    href: 'https://cn.vuejs.org/',
    spriteIndex: 19,
    glowColor: '#3fb27f'
  },
  {
    title: 'Stack Overflow',
    name: 'Stack Overflow',
    href: 'https://stackoverflow.com/',
    spriteIndex: 18,
    glowColor: '#f48024'
  },
  {
    name: 'Wikipedia',
    href: 'https://zh.wikipedia.org/',
    spriteIndex: 4,
    glowColor: '#a3a3a3'
  },
  {
    name: '布谷',
    href: 'https://www.bugutv.vip/',
    spriteIndex: 3,
    glowColor: '#ffb224'
  },
  {
    name: 'LanZou',
    href: 'https://pc.woozooo.com/',
    spriteIndex: 11,
    glowColor: '#a4fc5a'
  },
  {
    name: 'Figma',
    href: 'https://www.figma.com/',
    icon: './images/figma.svg',
    glowColor: '#a259ff'
  },
  {
    name: 'Wallhaven',
    href: 'https://wallhaven.cc/',
    icon: './images/wallhaven.svg',
    glowColor: '#5cc8ff'
  }
]
</script>

<style lang="scss" scoped>
.bookmark-grid {
  --columns: 3;
  display: grid;
  grid-template-columns: repeat(var(--columns), minmax(0, 90px));
  gap: 18px 14px;
  width: fit-content;
  margin-inline: auto;
  padding-block: 25px;

  @media (min-width: 40rem) {
    --columns: 6;
  }

  @media (min-width: 60rem) {
    --columns: 8;
  }

  @media (min-width: 84rem) {
    --columns: 12;
  }
}

.box {
  --glow-color: #4c8dff;
  animation: fadeInDown 1s;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 6px;
  cursor: pointer;
}

.box > a {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 72px;
  height: 72px;
  border-radius: 16px;
  z-index: 2;
}

.box > a:focus-visible {
  outline: 3px solid var(--glow-color);
  outline-offset: 4px;
}

.icon-sweep-light {
  position: relative;
  display: grid;
  place-items: center;
  width: 72px;
  height: 72px;
  border-radius: 14px;
  background: var(--bookmark-grid-card-bg, #1b1b1b);
  border: 1px solid var(--bookmark-grid-card-border, rgba(38, 38, 38, 0.7));
  transition: transform 0.2s ease;
  overflow: hidden;
  z-index: 0;
}

.icon-sweep-light img.icon {
  width: 42px;
  height: 42px;
  border-radius: 23%;
  -webkit-user-select: none;
  user-select: none;
  filter: drop-shadow(0 0 0.8rem color-mix(in srgb, var(--glow-color) 40%, transparent));
}

.icon-sweep-light img.icon.invert-dark {
  filter: var(--icon-invert-filter) drop-shadow(0 0 0.8rem color-mix(in srgb, var(--glow-color) var(--icon-glow-alpha, 40%), transparent));
}

.bookmark-sprite {
  display: block;
  width: 42px;
  height: 42px;
  padding: 0;
  overflow: visible;
  background-repeat: no-repeat;
  background-size: 210px 168px;
  -webkit-user-select: none;
  user-select: none;
  filter: drop-shadow(0 0 0.8rem color-mix(in srgb, var(--glow-color) 40%, transparent));
}

.icon-sweep-light::before {
  content: '';
  position: absolute;
  inset: 12%;
  border-radius: inherit;
  background: var(--glow-color, #4c8dff);
  filter: blur(18px);
  opacity: 0;
  transition: opacity 0.2s ease;
  z-index: -1;
}

.box:hover .icon-sweep-light {
  transform: translateY(-4px);
}

.box:hover .icon-sweep-light::before {
  opacity: 1;
}

.url {
  color: var(--bookmark-grid-url-color, #e6e6e6);
  font-size: 13px;
  line-height: 1.5;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>

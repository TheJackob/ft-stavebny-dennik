<script setup lang="ts">
    import { useRouter } from 'vue-router'

    const router = useRouter()
</script>

<template>
    <header>
        <div class="wrap bar">
            <RouterLink to="/projects" class="brand">
                <img src="/logo.svg" alt="Logo">Stavebný denník
            </RouterLink>

            <nav>
                <RouterLink to="/projects" :class="{ current: $route.path.startsWith('/projects') }">
                    <v-icon icon="mdi-folder-outline"/> Projekty
                </RouterLink>

                <RouterLink to="/employees">
                    <v-icon icon="mdi-account-group-outline"/> Zamestnantci
                </RouterLink>
            </nav>

            <small class="ml-auto muted">
                Demo · Údaje zostávajú v tomto prehliadači
            </small>
        </div>
    </header>
</template>

<style scoped>
    header {
        background: white;
        border-bottom: 1px solid #dfe5ef;
    }

    .bar, nav, nav a {
        display: flex;
        align-items: center;
    }

    .bar {
        gap: 54px;
        min-height: 76px;
    }

    nav {
        align-self: stretch;
        gap: 28px;
    }

    nav a {
        height: 100%;
        gap: 8px;
        font-size: 14px;
        font-weight: 600;
        color: #58708c;
        border-bottom: 3px solid transparent;
        padding-top: 3px;
    }

    nav a.current,
    nav a.router-link-active,
    nav a:hover {
        color: #215cc9;
        border-color: currentColor;
    }
    
    .bar .v-btn {
        margin-left: auto;
        color: #536783;
    }

    @media (max-width: 850px) {
        .bar {
            flex-wrap: wrap;
            gap: 2px;
            padding-top: 10px;
        }
        nav {
            width: 100%;
            order: 3;
            height: 50px;
        }
        .bar .v-btn {
            min-width: 40px;
            padding: 0 6px;
        }
    }
</style>
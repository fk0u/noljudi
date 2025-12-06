// background.js

const API_URL = import.meta?.env?.VITE_API_URL
    ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/blacklist/sync`
    : 'http://localhost:8000/api/blacklist/sync';
const UPDATE_ALARM = 'update_blacklist';
const UPDATE_INTERVAL_MINUTES = 15; // more frequent auto-sync
const LOCK_RULE_ID = 99999;
const REDIRECT_URL = chrome.runtime.getURL('blocked.html');
const DEV_HOSTS = ['localhost', '127.0.0.1'];
const DEV_REGEX = '^https?:\/\/(localhost|127\.0\.0\.1)(:\\d+)?/.*';

chrome.runtime.onInstalled.addListener(() => {
    console.log('NolJudi Extension Installed');
    ensureAlarm();
    updateRules();
});

chrome.runtime.onStartup.addListener(() => {
    ensureAlarm();
    updateRules();
});

chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === UPDATE_ALARM) {
        updateRules();
    }
});

function ensureAlarm() {
    chrome.alarms.clear(UPDATE_ALARM, () => {
        chrome.alarms.create(UPDATE_ALARM, { periodInMinutes: UPDATE_INTERVAL_MINUTES });
    });
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'force_sync') {
        updateRules().then(() => sendResponse({ status: 'success' }));
        return true;
    }

    if (request.action === 'lock_24h') {
        activateLock();
        sendResponse({ status: 'locked' });
    }

    if (request.action === 'get_status') {
        Promise.all([getLockUntil(), chrome.storage.sync.get(['lastSync', 'ruleCount', 'version'])])
            .then(([lockUntil, { lastSync, ruleCount, version }]) => {
                sendResponse({ lockUntil, lastSync, ruleCount, version });
            });
        return true;
    }
});

async function getLockUntil() {
    const { lockUntil } = await chrome.storage.sync.get(['lockUntil']);
    return lockUntil ? new Date(lockUntil) : null;
}

async function activateLock() {
    const until = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await chrome.storage.sync.set({ lockUntil: until.toISOString() });
    await applyLockRule(until);
}

async function applyLockRule(until) {
    const lockRule = {
        id: LOCK_RULE_ID,
        priority: 2,
        action: {
            type: 'redirect',
            redirect: { url: `${REDIRECT_URL}?lock=true&until=${encodeURIComponent(until.toISOString())}` },
        },
        condition: {
            regexFilter: '.*',
            resourceTypes: ['main_frame'],
            excludedRequestDomains: DEV_HOSTS,
        },
    };

    const currentRules = await chrome.declarativeNetRequest.getDynamicRules();
    const currentIds = currentRules.map((r) => r.id);

    await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: currentIds,
        addRules: [lockRule],
    });

    await chrome.storage.local.set({ ruleCount: 1, lastSync: new Date().toISOString(), version: 'lockdown' });
}

async function updateRules() {
    const lockUntil = await getLockUntil();
    if (lockUntil && lockUntil > new Date()) {
        await applyLockRule(lockUntil);
        return;
    }

    try {
        const stored = await chrome.storage.sync.get(['hash']);

        const response = await fetch(API_URL, {
            method: 'POST',
            cache: 'no-store',
            headers: {
                'Content-Type': 'application/json',
                ...(stored.hash ? { 'If-None-Match': stored.hash } : {}),
            },
        });

        if (response.status === 304) {
            console.log('Blacklist up-to-date (304)');
            const now = new Date().toISOString();
            const { ruleCount, version } = await chrome.storage.sync.get(['ruleCount', 'version']);
            await chrome.storage.sync.set({ lastSync: now, ruleCount, version, hash: stored.hash });
            await chrome.storage.local.set({ lastSync: now, ruleCount, version });
            return;
        }

        const data = await response.json();
        const domains = (data.domains || []).filter((d) => !DEV_HOSTS.includes(d));

        // Skip if nothing changed
        if (data.hash && stored.hash && stored.hash === data.hash) {
            console.log('Blacklist up-to-date, skip rule update');
            return;
        }

        const rules = domains.map((domain, index) => ({
            id: index + 1,
            priority: 1,
            action: {
                type: 'redirect',
                redirect: { url: `${REDIRECT_URL}?domain=${encodeURIComponent(domain)}` },
            },
            condition: {
                urlFilter: domain,
                resourceTypes: ['main_frame'],
                excludedRequestRegexFilters: [DEV_REGEX],
            },
        }));

        const currentRules = await chrome.declarativeNetRequest.getDynamicRules();
        const currentRuleIds = currentRules.map((rule) => rule.id);

        await chrome.declarativeNetRequest.updateDynamicRules({
            removeRuleIds: currentRuleIds,
            addRules: rules,
        });

        const now = new Date().toISOString();
        await chrome.storage.sync.set({
            lastSync: now,
            ruleCount: rules.length,
            version: data.version,
            domains,
            hash: data.hash,
        });

        await chrome.storage.local.set({ lastSync: now, ruleCount: rules.length, version: data.version });
        console.log(`Updated ${rules.length} blocking rules.`);
    } catch (error) {
        console.error('Failed to sync blacklist:', error);
    }
}

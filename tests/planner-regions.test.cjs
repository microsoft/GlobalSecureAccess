const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(
    __dirname, '..', 'website', 'static', 'Tools', 'GSA-PA-Planner', 'js', 'connectorGroups.js'
), 'utf8');

function createManager(regions) {
    const storage = new Map();
    const context = vm.createContext({
        console,
        schemaLoader: { getDefaultInputs: () => ({}) },
        localStorage: {
            getItem: key => storage.get(key) ?? null,
            setItem: (key, value) => storage.set(key, value),
            removeItem: key => storage.delete(key)
        }
    });
    vm.runInContext(source, context);
    const manager = vm.runInContext('connectorGroupManager', context);
    manager.importFromJSON(JSON.stringify({
        name: 'Regional import',
        sites: regions.map((region, index) => ({
            name: `Site ${index + 1}`,
            region,
            location: 'Paris, France',
            numberOfApps: 4,
            workloadConfig: { expectedConcurrentUsers: 100, requestsPerUser: 2 }
        }))
    }));
    manager.getAllConnectorGroups().forEach(group => {
        group.results = { serversRequired: 2, limitingFactor: 'CPU' };
    });
    return manager;
}

test('imported region names cannot collide with inherited object properties', () => {
    const manager = createManager(['Europe', 'constructor', 'toString', '__proto__', 'constructor']);
    const summary = manager.getSummary();

    assert.equal(summary.totalGroups, 5);
    assert.equal(summary.totalRegions, 4);
    assert.equal(summary.totalServers, 10);
    assert.equal(summary.byRegion.constructor.groups.length, 2);
    assert.equal(summary.byRegion.constructor.totalApps, 8);
    assert.equal(summary.byRegion.constructor.totalServers, 4);
    for (const region of ['Europe', 'constructor', 'toString', '__proto__']) {
        assert.ok(Object.hasOwn(summary.byRegion, region), `Missing own region entry: ${region}`);
    }
});

test('JSON export and re-import preserve every region, including __proto__', () => {
    const regions = ['Europe', 'constructor', 'toString', '__proto__'];
    const manager = createManager(regions);
    const exported = JSON.parse(manager.exportToJSON());

    assert.deepEqual(Object.keys(exported.summary.byRegion), regions);
    for (const region of regions) {
        assert.ok(Object.hasOwn(exported.summary.byRegion, region), `Region was lost from JSON: ${region}`);
        assert.deepEqual(exported.summary.byRegion[region], {
            sites: 1, users: 333, servers: 2, apps: 4
        });
    }

    manager.importFromJSON(JSON.stringify(exported));
    assert.deepEqual(Object.keys(manager.getSummary().byRegion), regions);
    assert.equal(manager.getSummary().byRegion.__proto__.groups.length, 1);
});

test('ordinary and empty regional exports retain their JSON shape', () => {
    const manager = createManager(['Europe', 'Europe']);
    assert.deepEqual(JSON.parse(manager.exportToJSON()).summary, {
        totalSites: 2,
        totalUsers: 666,
        totalServers: 4,
        totalApps: 8,
        byRegion: { Europe: { sites: 2, users: 666, servers: 4, apps: 8 } }
    });

    manager.connectorGroups = [];
    assert.deepEqual(JSON.parse(manager.exportToJSON()).summary, {
        totalSites: 0,
        totalUsers: 0,
        totalServers: 0,
        totalApps: 0,
        byRegion: {}
    });
});

const apps = new Map();

function registerApp(name, icon, launchFunction) {
    apps.set(name, {
        name,
        icon,
        launch: launchFunction,
    });
}

function loadApp(name) {
    const app = apps.get(name);
    if (app && app.launch) {
        return app.launch();
    } else {
        console.error(`App "${name}" not found or has no launch function.`);
    }
}


export { registerApp, loadApp, apps };

"""Build the ARM64 development APK using the cloud SDK and Java toolchains."""
import os
from pathlib import Path
import subprocess
from urllib.parse import urlparse

project = Path(__file__).resolve().parents[1]
sdk = "/workspace/.borderpass-android"
environment = {
    **os.environ,
    "ANDROID_HOME": sdk,
    "ANDROID_USER_HOME": sdk + "/user",
    "GRADLE_USER_HOME": "/workspace/.borderpass-gradle",
    "JAVA_HOME": "/workspace/.borderpass-jdk21",
    "NODE_ENV": "development",
}
properties = ["-Djavax.net.ssl.trustStore=/etc/ssl/certs/java/cacerts"]
proxy = urlparse(os.environ.get("HTTPS_PROXY", ""))
if proxy.hostname:
    for scheme in ("http", "https"):
        properties += [f"-D{scheme}.proxyHost={proxy.hostname}",
                       f"-D{scheme}.proxyPort={proxy.port or 80}"]
environment["JAVA_OPTS"] = " ".join(properties)
subprocess.run(
    ["./gradlew", ":app:assembleDebug", "--max-workers=2", "--no-daemon",
     "-PreactNativeArchitectures=arm64-v8a",
     "-Porg.gradle.java.installations.paths=/workspace/.borderpass-jdk17,/workspace/.borderpass-jdk21",
     *properties], cwd=project / "android", env=environment, check=True,
)

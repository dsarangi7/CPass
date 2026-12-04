#!/usr/bin/env bash
# Android toolchain for the Linux x86_64 cloud workspace.
set -euo pipefail
sdk=/workspace/.borderpass-android
jdk=/workspace/.borderpass-jdk17
cache=/tmp/borderpass-android-downloads
mkdir -p "$cache" "$sdk/cmdline-tools" "$jdk"
if [[ ! -x "$jdk/bin/javac" ]]; then
  archive=OpenJDK17U-jdk_x64_linux_hotspot_17.0.21.1_2.tar.gz
  curl -fLsS "https://github.com/adoptium/temurin17-binaries/releases/download/jdk-17.0.21.1%2B2/$archive" -o "$cache/$archive"
  echo "0b0ac5eab6db6abaec68c9913bcddb31321e5da411c45073d520d9c125e6f7b4  $cache/$archive" | sha256sum -c -
  tar -xf "$cache/$archive" -C "$jdk" --strip-components=1
fi
jdk21=/workspace/.borderpass-jdk21
if [[ ! -x "$jdk21/bin/javac" ]]; then
  archive=OpenJDK21U-jdk_x64_linux_hotspot_21.0.13.1_2.tar.gz
  curl -fLsS "https://github.com/adoptium/temurin21-binaries/releases/download/jdk-21.0.13.1%2B2/$archive" -o "$cache/$archive"
  echo "bb8a93f9ae6e7a693b2b721e85dbeff26ae1a77447985a8d7afcdd9c7cf6222e  $cache/$archive" | sha256sum -c -
  mkdir -p "$jdk21"
  tar -xf "$cache/$archive" -C "$jdk21" --strip-components=1
fi
if [[ ! -x "$sdk/cmdline-tools/latest/bin/sdkmanager" ]]; then
  curl -fLsS https://dl.google.com/android/repository/commandlinetools-linux-17093898_latest.zip -o "$cache/tools.zip"
  echo "004febf4fc1c08a429c3a8bb9811ce5b48c69652  $cache/tools.zip" | sha1sum -c -
  unzip -qo "$cache/tools.zip" -d "$sdk/cmdline-tools"
  mv "$sdk/cmdline-tools/cmdline-tools" "$sdk/cmdline-tools/latest"
fi
ANDROID_USER_HOME="$sdk/user" "$sdk/cmdline-tools/latest/bin/sdkmanager" --sdk_root="$sdk" platform-tools 'platforms;android-37.0' 'build-tools;37.0.0' 'build-tools;36.0.0' 'ndk;27.1.12297006' 'cmake;3.22.1' </dev/null
test -f "$sdk/platforms/android-37.0/android.jar"
"$jdk/bin/javac" -version

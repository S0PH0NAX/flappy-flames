import javax.inject.Inject

plugins {
    id("com.android.application")
}

android {
    namespace = "io.github.s0ph0nax.flappydragon"
    compileSdk = 37

    defaultConfig {
        // WORKING NAME. The package name can never change once the app is on Google Play: settle it before the first upload.
        applicationId = "io.github.s0ph0nax.flappydragon"
        minSdk = 26
        targetSdk = 36          // what Google Play asks of new apps since 2026-08-31
        versionCode = 1         // one higher for every upload to Google Play
        versionName = "1.0"
    }

    buildTypes {
        debug {
            versionNameSuffix = "-test"     // the test build, with LEVEL SELECT (src/debug/)
        }
        release {
            isMinifyEnabled = false
        }
    }

    // Sound is packed as it is, so the player can seek in it (looping music starts again from the beginning).
    androidResources {
        noCompress += listOf("m4a", "flac", "wav", "ogg")
    }
}

dependencies {
    implementation("androidx.activity:activity:1.13.1")
    implementation("androidx.core:core:1.20.0")
    implementation("androidx.webkit:webkit:1.18.0")
}

/** Packs the web game from the repository root into the app's assets under www/, and its icon as a drawable. */
abstract class PackGame @Inject constructor(private val files: FileSystemOperations) : DefaultTask() {
    @get:InputFiles
    @get:PathSensitive(PathSensitivity.RELATIVE)
    abstract val web: ConfigurableFileCollection

    @get:InputFile
    @get:PathSensitive(PathSensitivity.NONE)
    abstract val icon: RegularFileProperty

    @get:Internal
    abstract val root: DirectoryProperty

    @get:OutputDirectory
    abstract val assetsDir: DirectoryProperty

    @get:OutputDirectory
    abstract val resDir: DirectoryProperty

    @TaskAction
    fun pack() {
        files.sync {
            from(root) {
                include(WEB_FILES)
                exclude("**/.DS_Store")
                into("www")
            }
            into(assetsDir)
        }
        files.sync {
            from(icon) {
                rename { "icon_art.png" }
                into("drawable-nodpi")
            }
            into(resDir)
        }
    }

    companion object {
        val WEB_FILES = listOf("index.html", "manifest.json", "src/**", "assets/**")
    }
}

val gameRoot = rootProject.layout.projectDirectory.dir("..")

androidComponents {
    onVariants { variant ->
        val pack = tasks.register<PackGame>("pack${variant.name.replaceFirstChar(Char::uppercase)}Game") {
            root.set(gameRoot)
            web.from(fileTree(gameRoot) {
                include(PackGame.WEB_FILES)
                exclude("**/.DS_Store")
            })
            icon.set(gameRoot.file("assets/images/icon.png"))
        }
        variant.sources.assets?.addGeneratedSourceDirectory(pack, PackGame::assetsDir)
        variant.sources.res?.addGeneratedSourceDirectory(pack, PackGame::resDir)
    }
}

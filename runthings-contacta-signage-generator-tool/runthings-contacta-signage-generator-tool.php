<?php
/**
 * Plugin Name: Contacta - Signage Generator Tool
 * Description: Embeds the Contacta Signage Generator as a shortcode and WPBakery element.
 * Version: 0.1.0
 * Author: Run Things
 * Text Domain: runthings-contacta-signage-generator-tool
 */

if (!defined('ABSPATH')) {
    exit;
}

final class RunThings_Contacta_Signage_Generator_Tool {
    private const SHORTCODE = 'contacta_signage_generator_tool';
    private const SCRIPT_HANDLE = 'runthings-contacta-signage-generator-tool';
    private const STYLE_HANDLE = 'runthings-contacta-signage-generator-tool';
    private const MANIFEST_PATH = 'assets/manifest.json';
    private const ENTRY_KEY = 'index.html';

    /** @var array<string, mixed>|null */
    private $manifest = null;

    public function __construct() {
        add_action('init', array($this, 'register_shortcode'));
        add_action('wp_enqueue_scripts', array($this, 'register_assets'));
        add_action('init', array($this, 'register_wpbakery_element'), 20);
        add_filter('script_loader_tag', array($this, 'filter_script_tag'), 10, 3);
    }

    public function register_shortcode(): void {
        add_shortcode(self::SHORTCODE, array($this, 'render_shortcode'));
    }

    public function register_assets(): void {
        $entry = $this->get_manifest_entry();

        if ($entry === null) {
            return;
        }

        $asset_base_url = plugin_dir_url(__FILE__) . 'assets/';

        if (!empty($entry['css']) && is_array($entry['css'])) {
            foreach ($entry['css'] as $index => $css_file) {
                wp_register_style(
                    $index === 0 ? self::STYLE_HANDLE : self::STYLE_HANDLE . '-' . $index,
                    $asset_base_url . ltrim($css_file, '/'),
                    array(),
                    $this->get_asset_version($css_file)
                );
            }
        }

        if (!empty($entry['file']) && is_string($entry['file'])) {
            wp_register_script(
                self::SCRIPT_HANDLE,
                $asset_base_url . ltrim($entry['file'], '/'),
                array(),
                $this->get_asset_version($entry['file']),
                true
            );
        }
    }

    public function render_shortcode(): string {
        $entry = $this->get_manifest_entry();

        if ($entry === null || empty($entry['file'])) {
            if (current_user_can('manage_options')) {
                return '<p>Contacta Signage Generator assets have not been built yet. Run <code>npm run build:plugin</code>.</p>';
            }

            return '';
        }

        wp_enqueue_script(self::SCRIPT_HANDLE);

        $registered_styles = wp_styles()->registered;
        $style_index = 0;

        while (isset($registered_styles[$style_index === 0 ? self::STYLE_HANDLE : self::STYLE_HANDLE . '-' . $style_index])) {
            wp_enqueue_style($style_index === 0 ? self::STYLE_HANDLE : self::STYLE_HANDLE . '-' . $style_index);
            $style_index++;
        }

        return '<div class="runthings-contacta-signage-generator-tool" data-contacta-signage-generator-root></div>';
    }

    public function filter_script_tag(string $tag, string $handle, string $src): string {
        if ($handle !== self::SCRIPT_HANDLE) {
            return $tag;
        }

        return sprintf(
            '<script type="module" src="%s" id="%s-js"></script>',
            esc_url($src),
            esc_attr($handle)
        );
    }

    public function register_wpbakery_element(): void {
        if (!function_exists('vc_map')) {
            return;
        }

        vc_map(
            array(
                'name' => __('Signage Generator Tool', 'runthings-contacta-signage-generator-tool'),
                'base' => self::SHORTCODE,
                'category' => __('Contacta', 'runthings-contacta-signage-generator-tool'),
                'description' => __('Embed the Contacta signage generator.', 'runthings-contacta-signage-generator-tool'),
                'icon' => 'icon-wpb-ui-custom_heading',
                'params' => array(),
            )
        );

    }

    /** @return array<string, mixed>|null */
    private function get_manifest_entry(): ?array {
        if ($this->manifest === null) {
            $manifest_file = plugin_dir_path(__FILE__) . self::MANIFEST_PATH;

            if (!file_exists($manifest_file)) {
                return null;
            }

            $decoded_manifest = json_decode((string) file_get_contents($manifest_file), true);

            if (!is_array($decoded_manifest)) {
                return null;
            }

            $this->manifest = $decoded_manifest;
        }

        $entry = $this->manifest[self::ENTRY_KEY] ?? null;

        return is_array($entry) ? $entry : null;
    }

    private function get_asset_version(string $relative_path): ?int {
        $asset_path = plugin_dir_path(__FILE__) . 'assets/' . ltrim($relative_path, '/');

        if (!file_exists($asset_path)) {
            return null;
        }

        $modified_time = filemtime($asset_path);

        return $modified_time === false ? null : $modified_time;
    }
}

new RunThings_Contacta_Signage_Generator_Tool();

if (class_exists('WPBakeryShortCode') && !class_exists('WPBakeryShortCode_contacta_signage_generator_tool')) {
    class WPBakeryShortCode_contacta_signage_generator_tool extends WPBakeryShortCode {
    }
}

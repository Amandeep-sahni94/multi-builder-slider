<?php
/**
 * Build slider slides from dynamic sources.
 *
 * @package multi-builder-slider
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class MBS_Dynamic_Source {

	/**
	 * Check if WooCommerce products can be loaded.
	 */
	public static function is_woocommerce_active() {
		return class_exists( 'WooCommerce' );
	}

	/**
	 * Public post types for the Latest Posts source.
	 */
	public static function get_post_type_options() {
		$post_types = get_post_types( array( 'public' => true ), 'objects' );
		$options    = array();

		foreach ( $post_types as $post_type ) {
			if ( in_array( $post_type->name, array( 'attachment', 'product' ), true ) ) {
				continue;
			}
			$options[] = array(
				'label' => $post_type->labels->name,
				'value' => $post_type->name,
			);
		}

		if ( empty( $options ) ) {
			$options[] = array(
				'label' => __( 'Posts', 'multi-builder-slider' ),
				'value' => 'post',
			);
		}

		return $options;
	}

	/**
	 * Placeholder image used when a post has no featured image.
	 */
	public static function get_placeholder_image() {
		return plugins_url( 'images/placeholder-image.webp', ELEMENTOR_AIOS_SLIDER );
	}

	/**
	 * Built-in photos used by new sliders before the user adds their own.
	 */
	public static function get_default_images() {
		$images = array();
		for ( $i = 1; $i <= 4; $i++ ) {
			$images[] = plugins_url( 'images/slides/default-' . $i . '.jpg', ELEMENTOR_AIOS_SLIDER );
		}
		return $images;
	}

	/**
	 * Get slides for a source.
	 *
	 * @param array $args Source arguments.
	 * @return array
	 */
	public static function get_slides( $args ) {
		$args = wp_parse_args(
			$args,
			array(
				'source_type'     => 'manual',
				'post_type'       => 'post',
				'count'           => 5,
				'post_id'         => 0,
				'field'           => '',
				'context_post_id' => 0,
			)
		);

		$source = sanitize_key( $args['source_type'] );
		$count  = max( 1, min( 50, (int) $args['count'] ) );
		$slides = array();

		if ( 'posts' === $source ) {
			$post_type = sanitize_key( $args['post_type'] );
			$post_type = post_type_exists( $post_type ) ? $post_type : 'post';
			$slides    = self::get_posts_slides( $post_type, $count );
		} elseif ( 'products' === $source ) {
			$slides = self::get_product_slides( $count );
		} elseif ( 'custom_fields' === $source ) {
			$slides = self::get_custom_field_slides( $args );
		}

		return apply_filters( 'mbs_dynamic_slides', $slides, $args, $source );
	}

	/**
	 * Latest posts as slides.
	 */
	private static function get_posts_slides( $post_type, $count ) {
		$posts = get_posts(
			array(
				'post_type'           => $post_type,
				'post_status'         => 'publish',
				'posts_per_page'      => $count,
				'orderby'             => array(
					'date' => 'DESC',
					'ID'   => 'DESC',
				),
				'no_found_rows'       => true,
				'ignore_sticky_posts' => true,
			)
		);

		return array_map( array( __CLASS__, 'post_to_slide' ), $posts );
	}

	/**
	 * Latest WooCommerce products as slides.
	 */
	private static function get_product_slides( $count ) {
		if ( ! self::is_woocommerce_active() || ! function_exists( 'wc_get_products' ) ) {
			return array();
		}

		$products = wc_get_products(
			array(
				'status'     => 'publish',
				'limit'      => $count,
				'orderby'    => 'date',
				'order'      => 'DESC',
				'visibility' => 'visible',
			)
		);

		$slides = array();
		foreach ( $products as $product ) {
			if ( ! is_object( $product ) || ! method_exists( $product, 'get_id' ) ) {
				continue;
			}
			$post = get_post( $product->get_id() );
			if ( $post ) {
				$slides[] = self::post_to_slide( $post );
			}
		}

		return $slides;
	}

	/**
	 * Convert a post or product into a slide.
	 */
	private static function post_to_slide( $post ) {
		$image   = get_the_post_thumbnail_url( $post, 'large' );
		$excerpt = get_the_excerpt( $post );
		$excerpt = wp_trim_words( wp_strip_all_tags( $excerpt ), 30, '…' );

		return array(
			'title'      => get_the_title( $post ),
			'content'    => $excerpt,
			'imageUrl'   => $image ? $image : self::get_placeholder_image(),
			'titleUrl'   => get_permalink( $post ),
			'buttonText' => '',
			'buttonUrl'  => '',
			'showButton' => false,
			'datetime'   => '',
		);
	}

	/**
	 * Build slides from a custom field that holds a list of rows.
	 */
	private static function get_custom_field_slides( $args ) {
		$field = isset( $args['field'] ) ? sanitize_text_field( $args['field'] ) : '';
		if ( '' === $field ) {
			return array();
		}

		$post_id = (int) $args['post_id'];
		if ( $post_id <= 0 ) {
			$post_id = (int) $args['context_post_id'];
		}
		if ( $post_id <= 0 || ! get_post( $post_id ) ) {
			return array();
		}

		$value = null;
		if ( function_exists( 'get_field' ) ) {
			$value = get_field( $field, $post_id );
		}
		if ( empty( $value ) ) {
			$value = get_post_meta( $post_id, $field, true );
		}
		if ( is_string( $value ) ) {
			$decoded = json_decode( $value, true );
			if ( is_array( $decoded ) ) {
				$value = $decoded;
			}
		}
		if ( ! is_array( $value ) || empty( $value ) ) {
			return array();
		}
		if ( self::is_assoc( $value ) ) {
			$value = array( $value );
		}

		$slides = array();
		foreach ( $value as $row ) {
			if ( ! is_array( $row ) ) {
				continue;
			}
			$slide = self::row_to_slide( $row );
			if ( '' !== $slide['title'] || '' !== $slide['content'] || '' !== $slide['imageUrl'] || '' !== $slide['buttonText'] ) {
				$slides[] = $slide;
			}
		}

		return $slides;
	}

	private static function is_assoc( $value ) {
		return array_keys( $value ) !== range( 0, count( $value ) - 1 );
	}

	private static function row_raw( $row, $keys ) {
		foreach ( $keys as $key ) {
			if ( isset( $row[ $key ] ) && '' !== $row[ $key ] && null !== $row[ $key ] ) {
				return $row[ $key ];
			}
		}
		return '';
	}

	private static function row_text( $row, $keys ) {
		foreach ( $keys as $key ) {
			if ( ! isset( $row[ $key ] ) || ! is_scalar( $row[ $key ] ) ) {
				continue;
			}
			$text = trim( (string) $row[ $key ] );
			if ( '' !== $text ) {
				return $text;
			}
		}
		return '';
	}

	private static function value_to_url( $value ) {
		if ( is_array( $value ) ) {
			if ( ! empty( $value['url'] ) && is_scalar( $value['url'] ) ) {
				return trim( (string) $value['url'] );
			}
			if ( ! empty( $value['id'] ) && is_numeric( $value['id'] ) ) {
				return (string) wp_get_attachment_image_url( (int) $value['id'], 'large' );
			}
			return '';
		}
		if ( is_numeric( $value ) ) {
			return (string) wp_get_attachment_image_url( (int) $value, 'large' );
		}
		return is_string( $value ) ? trim( $value ) : '';
	}

	private static function value_to_link( $value ) {
		if ( is_array( $value ) ) {
			return isset( $value['url'] ) && is_scalar( $value['url'] ) ? trim( (string) $value['url'] ) : '';
		}
		return is_scalar( $value ) ? trim( (string) $value ) : '';
	}

	private static function row_to_slide( $row ) {
		$button_text = self::row_text( $row, array( 'buttonText', 'button_text', 'button_label' ) );

		return array(
			'title'      => self::row_text( $row, array( 'title', 'heading', 'post_title' ) ),
			'content'    => self::row_text( $row, array( 'content', 'text', 'description', 'excerpt' ) ),
			'imageUrl'   => self::value_to_url( self::row_raw( $row, array( 'imageUrl', 'image_url', 'image', 'thumbnail', 'photo' ) ) ),
			'titleUrl'   => self::value_to_link( self::row_raw( $row, array( 'titleUrl', 'title_url', 'link', 'url' ) ) ),
			'buttonText' => $button_text,
			'buttonUrl'  => self::value_to_link( self::row_raw( $row, array( 'buttonUrl', 'button_url', 'button_link' ) ) ),
			'showButton' => '' !== $button_text,
			'datetime'   => self::row_text( $row, array( 'datetime', 'date' ) ),
		);
	}
}

CREATE TYPE "public"."estado_lote" AS ENUM('borrador', 'en_revision', 'verificado', 'preventa_abierta', 'preventa_cerrada', 'tostado', 'despachado');--> statement-breakpoint
CREATE TYPE "public"."fuente_carta" AS ENUM('q_grader', 'laboratorio_cooperativa', 'almacafe', 'aliado_plataforma');--> statement-breakpoint
CREATE TYPE "public"."modalidad_despacho" AS ENUM('gestion', 'punto_entrega', 'propio');--> statement-breakpoint
CREATE TYPE "public"."nivel_catalogo" AS ENUM('origen', 'reserva');--> statement-breakpoint
CREATE TYPE "public"."tipo_molienda" AS ENUM('grano', 'molido');--> statement-breakpoint
CREATE TABLE "caficultores" (
	"id" text PRIMARY KEY NOT NULL,
	"usuario_id" uuid,
	"slug" text NOT NULL,
	"nombre" text NOT NULL,
	"finca" text NOT NULL,
	"vereda" text NOT NULL,
	"municipio" text NOT NULL,
	"departamento" text NOT NULL,
	"altitud_msnm" integer DEFAULT 0 NOT NULL,
	"hectareas" double precision DEFAULT 0 NOT NULL,
	"lema" text DEFAULT '' NOT NULL,
	"historia" text[] DEFAULT '{}' NOT NULL,
	"variedades" text[] DEFAULT '{}' NOT NULL,
	"modalidad_despacho" "modalidad_despacho" DEFAULT 'gestion' NOT NULL,
	"es_fundador" boolean DEFAULT false NOT NULL,
	"vinculado_desde" timestamp with time zone DEFAULT now() NOT NULL,
	"iniciales" text DEFAULT '' NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	"actualizado_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "caficultores_usuario_id_unique" UNIQUE("usuario_id"),
	CONSTRAINT "caficultores_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "lotes" (
	"id" text PRIMARY KEY NOT NULL,
	"caficultor_id" text NOT NULL,
	"slug" text NOT NULL,
	"nombre" text DEFAULT '' NOT NULL,
	"descripcion" text DEFAULT '' NOT NULL,
	"variedad" text DEFAULT '' NOT NULL,
	"proceso" text DEFAULT '' NOT NULL,
	"altitud_msnm" integer DEFAULT 0 NOT NULL,
	"perfil_tostion" text DEFAULT '' NOT NULL,
	"nivel" "nivel_catalogo" DEFAULT 'origen' NOT NULL,
	"estado" "estado_lote" DEFAULT 'borrador' NOT NULL,
	"fecha_tueste_programada" date,
	"fecha_tueste_declarada" date,
	"cupo_bolsas" integer DEFAULT 0 NOT NULL,
	"cupo_vendido" integer DEFAULT 0 NOT NULL,
	"metodos_sugeridos" text[] DEFAULT '{}' NOT NULL,
	"carta_puntaje" numeric(4, 2) DEFAULT '0' NOT NULL,
	"carta_fuente" "fuente_carta" DEFAULT 'q_grader' NOT NULL,
	"carta_entidad" text DEFAULT '' NOT NULL,
	"carta_fecha" date,
	"carta_verificado_por" text,
	"carta_verificado_en" timestamp with time zone,
	"carta_notas" text[] DEFAULT '{}' NOT NULL,
	"carta_fragancia" numeric(4, 2) DEFAULT '0' NOT NULL,
	"carta_sabor" numeric(4, 2) DEFAULT '0' NOT NULL,
	"carta_acidez" numeric(4, 2) DEFAULT '0' NOT NULL,
	"carta_cuerpo" numeric(4, 2) DEFAULT '0' NOT NULL,
	"carta_balance" numeric(4, 2) DEFAULT '0' NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	"actualizado_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "lotes_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "presentaciones" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lote_id" text NOT NULL,
	"tipo" "tipo_molienda" DEFAULT 'grano' NOT NULL,
	"gramos" integer DEFAULT 0 NOT NULL,
	"precio" integer DEFAULT 0 NOT NULL,
	"orden" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "lotes" ADD CONSTRAINT "lotes_caficultor_id_caficultores_id_fk" FOREIGN KEY ("caficultor_id") REFERENCES "public"."caficultores"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "presentaciones" ADD CONSTRAINT "presentaciones_lote_id_lotes_id_fk" FOREIGN KEY ("lote_id") REFERENCES "public"."lotes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "caficultores_usuario_idx" ON "caficultores" USING btree ("usuario_id");--> statement-breakpoint
CREATE INDEX "lotes_caficultor_idx" ON "lotes" USING btree ("caficultor_id");--> statement-breakpoint
CREATE INDEX "lotes_estado_idx" ON "lotes" USING btree ("estado");--> statement-breakpoint
CREATE INDEX "lotes_tueste_idx" ON "lotes" USING btree ("fecha_tueste_programada");--> statement-breakpoint
CREATE INDEX "presentaciones_lote_idx" ON "presentaciones" USING btree ("lote_id");
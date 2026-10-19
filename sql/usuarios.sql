
create table usuarios (
    id int unsigned not  null AUTO_INCREMENT,
    email varchar(120) not  null,
    senha_hash char(60) not  null,
    criado_em datetime not  null default CURRENT_TIMESTAMP,
    primary key (id),
    unique key (email)
) ENGINE=InnoDB default CHARSET=utf8mb4;